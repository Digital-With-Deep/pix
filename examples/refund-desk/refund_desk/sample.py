"""Sample store data. Every person, order and amount is made up."""

REQUESTS = [
    {"order": "88201", "customer": "Maya Chen", "says": "The mug came in three pieces."},
    {"order": "88204", "customer": "Luis Ortega", "says": "You took the money twice."},
    {"order": "88210", "customer": "Tom Becker", "says": "It never arrived."},
    {"order": "88207", "customer": "Priya Nair", "says": "It came nine days late."},
    {"order": "88213", "customer": "Ana Duarte", "says": "I see this charge two times."},
    {"order": "88215", "customer": "Sam Whitley", "says": "Wrong size, I sent it back."},
    {"order": "88228", "customer": "Grace Obi", "says": "Still nothing after three weeks."},
    {"order": "88216", "customer": "Jo Park", "says": "I don't use it. Can I return it?"},
    {"order": "88222", "customer": "Elise Moreau", "says": "The lamp arrived cracked."},
    {"order": "88219", "customer": "Ravi Mehta", "says": "I paid for next day delivery and waited a week."},
    {"order": "88225", "customer": "Ken Sato", "says": "I returned it. Where is my refund?"},
    {"order": "88230", "customer": "Omar Haddad", "says": "The jug leaks. Photo attached."},
]

# What the store's own systems know. Two payments mean that the customer was charged twice.
ORDERS = {
    "88201": {"total": 24, "delivery_fee": 5, "payments": ["pay_5501"], "damage_photo": True},
    "88204": {"total": 18.5, "delivery_fee": 5, "payments": ["pay_5507", "pay_5508"]},
    "88207": {"total": 61, "delivery_fee": 9, "payments": ["pay_5512"]},
    "88210": {"total": 142, "delivery_fee": 9, "payments": ["pay_5519"]},
    "88213": {"total": 184, "delivery_fee": 0, "payments": ["pay_5521", "pay_5522"]},
    "88215": {"total": 39, "delivery_fee": 5, "payments": ["pay_5524"], "returned": True},
    "88216": {"total": 45, "delivery_fee": 5, "payments": ["pay_5430"]},
    "88219": {"total": 48, "delivery_fee": 12, "payments": ["pay_5531"]},
    "88222": {"total": 86, "delivery_fee": 9, "payments": ["pay_5533"]},
    "88225": {"total": 27, "delivery_fee": 5, "payments": ["pay_5490"], "returned": True, "refunded_on": "Dec 22"},
    "88228": {"total": 33, "delivery_fee": 5, "payments": ["pay_5476"]},
    "88230": {"total": 55, "delivery_fee": 5, "payments": ["pay_5540"], "damage_photo": True},
}

COURIER = {
    "88201": {"status": "delivered", "days_ago": 2},
    "88204": {"status": "delivered", "days_ago": 4},
    "88207": {"status": "late", "days_ago": 1},
    "88210": {"status": "delivered", "days_ago": 9, "door_photo": "Dec 21, 2:14 PM"},
    "88213": {"status": "delivered", "days_ago": 3},
    "88215": {"status": "delivered", "days_ago": 12},
    "88216": {"status": "delivered", "days_ago": 47},
    "88219": {"status": "late", "days_ago": 2},
    "88222": {"status": "delivered", "days_ago": 5},
    "88225": {"status": "delivered", "days_ago": 20},
    "88228": {"status": "lost"},
    "88230": {"status": "delivered", "days_ago": 3},
}

# Refunds in the last 60 days, by order. Orders that aren't here have none.
EARLIER_REFUNDS = {"88215": 1, "88222": 3, "88225": 1}
