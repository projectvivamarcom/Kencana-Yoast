import json
import glob
import os

convs = [
    'ce64222d-32ab-43a4-818b-69106e557f2a',
    'fa5d906f-fcef-41cf-a329-28198edd6521',
    'efdec9ea-dbda-4e62-9a34-679880778063',
    'd49322db-2cf3-49c2-a030-e7b0a828',
    '0586c474-1ae4-4adf-8221-3e803155d8e6',
    'f8bf0739-7ef9-4871-89ee-ba19cb2a1d5b'
]

brain_dir = r'C:\Users\KENCANA\.gemini\antigravity\brain'

for cid in convs:
    p = os.path.join(brain_dir, cid, '.system_generated', 'logs', 'transcript.jsonl')
    if os.path.exists(p):
        print(f"=== Conversation {cid} ===")
        with open(p, 'r', encoding='utf-8') as f:
            for line in f:
                try:
                    obj = json.loads(line)
                    if obj.get('type') == 'USER_INPUT':
                        print("  USER:", obj.get('content')[:150])
                except:
                    pass
