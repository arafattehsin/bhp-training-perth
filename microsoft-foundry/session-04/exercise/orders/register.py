"""The order system of record. Run the administrative commands on the order server."""

import argparse
import hashlib
import json
import os
import secrets
import sqlite3
from contextlib import contextmanager
from pathlib import Path
from uuid import UUID, uuid4


@contextmanager
def database():
    path = Path(os.environ.get("COLLECTION_DB", "/home/data/collection.sqlite"))
    path.parent.mkdir(parents=True, exist_ok=True)
    db = sqlite3.connect(path, timeout=20)
    db.row_factory = sqlite3.Row
    try:
        with db:
            db.executescript("""
                CREATE TABLE IF NOT EXISTS customers (
                    label TEXT PRIMARY KEY, key_hash TEXT UNIQUE NOT NULL, desk TEXT NOT NULL,
                    changes INTEGER NOT NULL, generation TEXT NOT NULL);
                CREATE TABLE IF NOT EXISTS receipts (
                    customer TEXT, request_id TEXT, result TEXT NOT NULL,
                    PRIMARY KEY(customer, request_id));
            """)
            yield db
    finally:
        db.close()


def digest(key):
    return hashlib.sha256(key.encode()).hexdigest()


def customer(key):
    with database() as db:
        row = db.execute(
            "SELECT label FROM customers WHERE key_hash=?", (digest(key),)
        ).fetchone()
        return row["label"] if row else None


def issue(label):
    key = secrets.token_urlsafe(32)
    with database() as db:
        db.execute(
            "INSERT INTO customers VALUES (?,?, 'East Desk',0,?)",
            (label, digest(key), uuid4().hex),
        )
    return key


def reset(label):
    with database() as db:
        if not db.execute(
            "UPDATE customers SET desk='East Desk', changes=0, generation=? WHERE label=?",
            (uuid4().hex, label),
        ).rowcount:
            raise ValueError("Unknown learner label.")
        db.execute("DELETE FROM receipts WHERE customer=?", (label,))


def record(db, label):
    row = db.execute(
        "SELECT desk, changes, generation FROM customers WHERE label=?", (label,)
    ).fetchone()
    if not row:
        raise ValueError("Unknown learner.")
    return {
        "order_id": "1042",
        "status": "Ready for collection",
        "desk": row["desk"],
        "changes": row["changes"],
        "revision": f"{row['generation']}-{row['changes']}",
    }


def lookup(label, order_id):
    if order_id != "1042":
        return {"order_id": order_id, "status": "Unknown order"}
    with database() as db:
        return record(db, label)


def change(label, order_id, desk, revision, request_id):
    if order_id != "1042" or desk not in ("East Desk", "West Desk"):
        raise ValueError("Unknown order or collection desk.")
    UUID(request_id)
    with database() as db:
        db.execute("BEGIN IMMEDIATE")
        previous = db.execute(
            "SELECT result FROM receipts WHERE customer=? AND request_id=?",
            (label, request_id),
        ).fetchone()
        if previous:
            return json.loads(previous["result"])
        current = record(db, label)
        if current["revision"] != revision:
            raise ValueError(
                "The order changed. Look it up again before requesting a move."
            )
        if desk != current["desk"]:
            db.execute(
                "UPDATE customers SET desk=?, changes=changes+1 WHERE label=?",
                (desk, label),
            )
        result = record(db, label)
        db.execute(
            "INSERT INTO receipts VALUES (?,?,?)",
            (label, request_id, json.dumps(result)),
        )
        return result


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("command", choices=["issue", "reset", "show"])
    parser.add_argument("label")
    args = parser.parse_args()
    if args.command == "issue":
        print(issue(args.label))
    elif args.command == "reset":
        reset(args.label)
        print("Order 1042 reset to East Desk with zero changes.")
    else:
        print(json.dumps(lookup(args.label, "1042"), indent=2))
