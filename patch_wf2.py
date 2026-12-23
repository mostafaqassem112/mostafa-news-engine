p = '/tmp/mne/.github/workflows/hourly.yml'
s = open(p, encoding='utf-8').read()

s = s.replace('''          mkdir -p /tmp/gen/site/assets/ai /tmp/gen/site/assets/real
          if [ -d "$GITHUB_WORKSPACE/ai" ]; then cp "$GITHUB_WORKSPACE"/ai/*.jpg /tmp/gen/site/assets/ai/ 2>/dev/null || true; fi
          if [ -d "$GITHUB_WORKSPACE/real" ]; then cp "$GITHUB_WORKSPACE"/real/*.jpg /tmp/gen/site/assets/real/ 2>/dev/null || true; fi''',
'''          mkdir -p /tmp/gen/site/assets/sections
          if [ -d "$GITHUB_WORKSPACE/sections" ]; then cp "$GITHUB_WORKSPACE"/sections/*.png /tmp/gen/site/assets/sections/ 2>/dev/null || true; fi''')

s = s.replace('''          python3 ogimg.py''',
'''          python3 ogimg.py
          python3 webp.py
          cp "$GITHUB_WORKSPACE/_headers" /tmp/gen/site/_headers
          cp "$GITHUB_WORKSPACE/indexnow-key.txt" "/tmp/gen/site/$(cat "$GITHUB_WORKSPACE/indexnow-key.txt").txt"''')

s = s.replace('''          cp /tmp/gen/site/assets/ai/*.jpg "$GITHUB_WORKSPACE/ai/" 2>/dev/null || true
          cp /tmp/gen/site/assets/real/*.jpg "$GITHUB_WORKSPACE/real/" 2>/dev/null || true''', '')

s = s.replace('''      - name: keep archive''',
'''      - name: indexnow
        continue-on-error: true
        run: python3 "$GITHUB_WORKSPACE/indexnow.py"

      - name: keep archive''', 1)

open(p, 'w', encoding='utf-8').write(s)
print('workflow patched cleanly')
