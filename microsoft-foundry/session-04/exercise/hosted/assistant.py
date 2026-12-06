"""Conversation state lives in the hosted session. Preferences live in Foundry Memory."""

import json
import sqlite3
from contextlib import closing
from pathlib import Path
from uuid import uuid4


class Conversation:
    def __init__(self, path, owner):
        self.path = Path(path)
        self.owner = owner
        with closing(self.connect()) as db:
            db.executescript("""
                CREATE TABLE IF NOT EXISTS focus(owner TEXT PRIMARY KEY, order_id TEXT);
                CREATE TABLE IF NOT EXISTS requests(id TEXT PRIMARY KEY, owner TEXT, args TEXT, decision TEXT);
            """)

    def connect(self):
        return sqlite3.connect(self.path, timeout=10, isolation_level=None)

    def order(self, value=None):
        with closing(self.connect()) as db:
            if value is not None:
                db.execute(
                    "INSERT OR REPLACE INTO focus VALUES (?,?)", (self.owner, value)
                )
            row = db.execute(
                "SELECT order_id FROM focus WHERE owner=?", (self.owner,)
            ).fetchone()
            return row[0] if row else ""

    def propose(self, args):
        key = str(uuid4())
        args = {**args, "request_id": key}
        with closing(self.connect()) as db:
            db.execute(
                "INSERT INTO requests VALUES (?,?,?,NULL)",
                (key, self.owner, json.dumps(args)),
            )
        return args

    def decide(self, key, decision):
        with closing(self.connect()) as db:
            db.execute("BEGIN IMMEDIATE")
            row = db.execute(
                "SELECT args,decision FROM requests WHERE id=? AND owner=?",
                (key, self.owner),
            ).fetchone()
            if not row or row[1] not in (None, decision):
                raise ValueError("This decision is unavailable. Ask for a new move.")
            db.execute("UPDATE requests SET decision=? WHERE id=?", (decision, key))
            db.commit()
            return json.loads(row[0])


async def respond(service, conversation, body):
    action = body["action"]
    if action == "decision":
        decision = body.get("decision")
        if decision not in ("approve", "deny"):
            raise ValueError("Select Approve or Deny.")
        args = conversation.decide(body["id"], decision)
        if decision == "deny":
            return {"answer": "Move denied. I did not call the change tool."}
        order, trace = await service.tool("change_collection_desk", args, approved=True)
        return {
            "answer": f"Order {order['order_id']} is at {order['desk']}.",
            "trace": trace,
            "order": order,
        }
    if action == "order":
        order, trace = await service.tool("lookup_order", {"order_id": "1042"})
        return {"order": order, "trace": trace}
    if action != "message":
        raise ValueError("Unknown exercise action.")
    intent = await service.intent(body["text"])
    kind, target = intent["intent"], intent["desk"]
    if kind == "remember":
        if target not in ("East Desk", "West Desk"):
            return {"answer": "Which desk should I remember, East Desk or West Desk?"}
        await service.memory(conversation.owner, "save", target)
        return {"answer": f"I've saved {target} as your preferred collection desk."}
    if kind == "forget":
        await service.memory(conversation.owner, "forget")
        return {"answer": "I've cleared your collection preference."}
    if kind == "help":
        return {
            "answer": "I can check an order, remember a preferred desk or help you move a collection."
        }
    preferred = await service.memory(conversation.owner)
    preference = (
        f"Your usual desk is {preferred}."
        if preferred
        else "You haven't saved a preferred desk."
    )
    if kind == "preference":
        return {"answer": preference}
    order_id = intent["order_id"] or conversation.order()
    if not order_id:
        return {"answer": "Which order number should I check?"}
    order, trace = await service.tool("lookup_order", {"order_id": order_id})
    if order["status"] == "Unknown order":
        conversation.order("")
        return {"answer": f"I couldn't find order {order_id}.", "trace": trace}
    conversation.order(order_id)
    result = {"trace": trace, "order": order}
    if kind == "move":
        desk = preferred if target == "usual" else target
        if desk not in ("East Desk", "West Desk"):
            return {
                **result,
                "answer": "Which collection desk would you like, East Desk or West Desk?",
            }
        if order["desk"] == desk:
            return {**result, "answer": f"Order {order_id} is already at {desk}."}
        args = conversation.propose(
            {"order_id": order_id, "desk": desk, "revision": order["revision"]}
        )
        return {
            **result,
            "proposal": args,
            "answer": f"Move order {order_id} from {order['desk']} to {desk}? Review the change below.",
        }
    return {
        **result,
        "answer": f"Order {order_id} is {order['status'].lower()} at {order['desk']}. {preference}",
    }
