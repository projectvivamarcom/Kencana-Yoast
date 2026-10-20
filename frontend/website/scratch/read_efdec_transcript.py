import json
import os

p = r'C:\Users\KENCANA\.gemini\antigravity\brain\efdec9ea-dbda-4e62-9a34-679880778063\.system_generated\logs\transcript.jsonl'
with open(p, 'r', encoding='utf-8') as f:
    for line in f:
        obj = json.loads(line)
        if obj.get('type') == 'USER_INPUT':
            print("=== USER ===")
            print(obj.get('content'))
        elif obj.get('type') == 'PLANNER_RESPONSE':
            # print tool calls or content
            calls = obj.get('tool_calls', [])
            if calls:
                print("TOOLS:", [c.get('tool') for c in calls])
            cnt = obj.get('content', '')
            if cnt:
                print("AGENT:", cnt[:300])
