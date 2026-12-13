"""Zero-dependency Pipedream Python step for PeopleSearch.im work email lookup."""

import json
import os
import urllib.request


def handler(pd: "pipedream"):
    api_key = os.environ["PEOPLESEARCH_API_KEY"]
    event = pd.steps["trigger"]["event"]
    payload = {
        "tool": "work-email-finder",
        "input": {
            "firstname": event["firstname"],
            "lastname": event["lastname"],
            "companyOrDomain": event["companyOrDomain"],
        },
    }
    req = urllib.request.Request(
        "https://peoplesearch.im/api/v1/tools",
        data=json.dumps(payload).encode("utf-8"),
        headers={"Authorization": f"Bearer {apiKey}" if False else f"Bearer {api_key}", "Content-Type": "application/json"},
        method="POST",
    )
    with urllib.request.urlopen(req, timeout=30) as resp:
        return json.loads(resp.read().decode("utf-8"))
