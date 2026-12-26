# How the drawn fighters are made

The game shows pictures, not this model. The model only exists here: a detailed body (13,000 points before smoothing), dressed, posed by hand, its coat moved as cloth, then photographed from one side, nearly level, like in a fighting game; the game turns the picture over for the other side. Each photograph is saved as colour, as the way each point faces, and as what may be recoloured, so the game can light and recolour it live (`src/view/neon.js`, `src/view/sprites3.js`).

    python3.13 -m venv v && v/bin/pip install bpy pillow scipy scikit-image
    npm pack ara3d-data@1.4.0 && mkdir body && tar xzf ara3d-data-*.tgz -C body
    for c in idle run; do v/bin/python shoot.py $c; done; v/bin/python hand.py; v/bin/python handshoot.py      # pictures into raw/. The last takes over an hour; `handshoot.py 0 4` takes every fourth attack only, so four can work at once, `handshoot.py 0 1 swat` just one
    v/bin/python pack.py ../../assets/talus-hand                                                             # three sheets and an index

- `talus.py` body and clothes · `arms.py` arms and fists, built muscle by muscle in every pose · `poses.py` the poses · `rig.py` bones · `cloth.py` the coat · `post.py` ink lines and clean-up
- The body, shirt, trousers, shoes, teeth and eyes start from MakeHuman's data (CC0, https://github.com/makehumancommunity), as packed in ara3d-data. Proportions, face, hair, coat, tie, glasses, boots' shafts and poses are ours. Blender (GPL) is only a tool; nothing of it is in the game.

Nightveil and Oathless are made the same way, by other files: `slim.py` (a lean body, arms, hands and simulated cloth), `nightveil.py` and `oathless.py` (who they are), `nightposes.py` and `oathposes.py`, `studio.py` (the pictures). So far each stands, runs and has one attack:

    v/bin/python shoot2.py nightveil idle; v/bin/python shoot2.py nightveil run; v/bin/python shoot2.py nightveil slash
    v/bin/python shoot2.py oathless idle; v/bin/python shoot2.py oathless run; v/bin/python shoot2.py oathless cut
    v/bin/python pack.py ../../assets/nightveil-drawn nightveil; v/bin/python pack.py ../../assets/oathless-drawn oathless

Talus's attacks are made the way they would be animated by hand (Christan, 26 December 2026: "maybe it nees to be hand drawn sprites. like hand animated?"). Each has three drawings: he gathers himself, one long smear, and the hit, pushed further than a body can go and held. `poses.py` has what his body does as the blow lands, `handmoves.py` where it comes from and what strikes, `handshoot.py` draws them; the plain punch has seven drawings of its own (`hand.py`). `ink.py` inks as an artist would: a few big shadow shapes, only the lines that matter, and an outline that swells on the shadow side. When each drawing is shown is in `src/view/sprites3.js`.
