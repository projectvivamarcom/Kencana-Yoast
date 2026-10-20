import json
import os

for cid in ['ebc11ec1-595e-49e2-b3a9-40931b0e7628', '5cbd4cc9-8c79-4b3a-a766-8bd375ec0d54']:
    p = os.path.join(r'C:\Users\KENCANA\.gemini\antigravity\brain', cid, '.system_generated', 'logs', 'transcript.jsonl')
    print(f"================ {cid} ================")
    with open(p, 'r', encoding='utf-8') as f:
        for line in f:
            obj = json.loads(line)
            if obj.get('type') == 'USER_INPUT':
                print("USER INPUT:", obj.get('content'))
            elif obj.get('type') == 'PLANNER_RESPONSE':
                cnt = obj.get('content', '')
                if cnt:
                    print("AGENT:", cnt[:300])
