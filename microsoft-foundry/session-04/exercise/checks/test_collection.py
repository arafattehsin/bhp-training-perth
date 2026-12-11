"""Offline checks for approval, retries, resets and per-learner order isolation."""

import asyncio
import os
import sys
import tempfile
import unittest
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from unittest.mock import AsyncMock, patch
from uuid import uuid4

ROOT = Path(__file__).resolve().parents[1]
sys.path[:0] = [str(ROOT / "hosted"), str(ROOT / "orders")]
import register
from assistant import Conversation, respond


class CollectionTests(unittest.TestCase):
    def setUp(self):
        temp = tempfile.TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        folder = Path(temp.name)
        env = patch.dict(os.environ, COLLECTION_DB=str(folder / "register.sqlite"))
        env.start()
        self.addCleanup(env.stop)
        self.key = register.issue("first")
        register.issue("second")
        self.session = Conversation(folder / "session.sqlite", "first")
        self.second = Conversation(folder / "session.sqlite", "second")

    def proposal(self):
        row = register.lookup("first", "1042")
        return self.session.propose(
            {"order_id": "1042", "revision": row["revision"], "desk": "West Desk"}
        )

    def test_denial_cannot_be_replayed_as_approval(self):
        proposal = self.proposal()
        service = AsyncMock()
        decision = {
            "action": "decision",
            "decision": "deny",
            "id": proposal["request_id"],
        }
        asyncio.run(respond(service, self.session, decision))
        service.tool.assert_not_awaited()
        with self.assertRaises(ValueError):
            asyncio.run(
                respond(service, self.session, {**decision, "decision": "approve"})
            )
        self.assertEqual(register.lookup("first", "1042")["changes"], 0)

    def test_duplicate_approval_is_one_write(self):
        args = self.proposal()
        self.session.decide(args["request_id"], "approve")
        with ThreadPoolExecutor(max_workers=4) as pool:
            rows = list(pool.map(lambda _: register.change("first", **args), range(8)))
        self.assertTrue(
            all(row["desk"] == "West Desk" and row["changes"] == 1 for row in rows)
        )
        self.assertEqual(register.lookup("second", "1042")["desk"], "East Desk")

    def test_stale_proposal_after_reset(self):
        args = self.proposal()
        register.reset("first")
        with self.assertRaises(ValueError):
            register.change("first", **args)

    def test_customer_and_session_boundaries(self):
        self.assertEqual(register.customer(self.key), "first")
        self.assertIsNone(register.customer("invalid"))
        args = self.proposal()
        with self.assertRaises(ValueError):
            self.second.decide(args["request_id"], "approve")
        with self.assertRaises(ValueError):
            self.session.decide(str(uuid4()), "approve")
        self.assertEqual(register.lookup("first", "9999")["status"], "Unknown order")


if __name__ == "__main__":
    unittest.main()
