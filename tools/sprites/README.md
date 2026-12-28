# How the drawn fighters are made

The game shows pictures, not this model. The model only exists here: a detailed body (13,000 points before smoothing), dressed, posed by hand, its coat moved as cloth, then photographed from one side, nearly level, like in a fighting game; the game turns the picture over for the other side. Each photograph is saved as colour, as the way each point faces, and as what may be recoloured, so the game can light and recolour it live (`src/view/neon.js`, `src/view/sprites3.js`).

    python3.13 -m venv v && v/bin/pip install bpy pillow scipy scikit-image
    npm pack ara3d-data@1.4.0 && mkdir body && tar xzf ara3d-data-*.tgz -C body
    for c in idle run; do v/bin/python shoot.py $c; done; v/bin/python hand.py; v/bin/python handshoot.py      # pictures into raw/. The last takes over an hour; `handshoot.py 0 4` takes every fourth attack only, so four can work at once, `handshoot.py 0 1 swat` just one
    v/bin/python pack.py ../../assets/talus-hand                                                             # three sheets and an index

- `talus.py` body and clothes · `arms.py` arms and fists, built muscle by muscle in every pose · `poses.py` the poses · `rig.py` bones · `cloth.py` the coat · `post.py` ink lines and clean-up
- The body, shirt, trousers, shoes, teeth and eyes start from MakeHuman's data (CC0, https://github.com/makehumancommunity), as packed in ara3d-data. Proportions, face, hair, coat, tie, glasses, boots' shafts and poses are ours. Blender (GPL) is only a tool; nothing of it is in the game.

One attack of Talus in place of another, without drawing the rest again: `handshoot.py 0 1 flex`, then `swap.py ../../assets/talus-hand fusebox flex`.

Nightveil and Oathless are made the same way, by other files: `slim.py` (a lean body, arms, hands and simulated cloth), `nightveil.py` and `oathless.py` (who they are), `nightposes.py` and `oathposes.py` (standing, running and the plain blow), `studio.py` (the pictures), `slimmoves.py` (every attack: what strikes, how he gathers himself, how it lands) and `slimshoot.py` (draws them; what a blade leaves behind it is worked out from the way the hand really goes):

    for c in idle run slash; do v/bin/python shoot2.py nightveil $c; done; for c in idle run cut; do v/bin/python shoot2.py oathless $c; done
    v/bin/python slimshoot.py nightveil; v/bin/python slimshoot.py oathless          # about 10 minutes with four at work: `slimshoot.py nightveil 0 2` takes every second attack. Set OMP_NUM_THREADS=1. SMALL=1 makes quick small ones, MISSING=1 only those not there yet
    v/bin/python pack.py ../../assets/nightveil-hand nightveil; v/bin/python pack.py ../../assets/oathless-hand oathless

All attacks are made the way they would be animated by hand (Christan, 26 December 2026: "maybe it nees to be hand drawn sprites. like hand animated?"). Each has three drawings: he gathers himself, one long smear, and the hit, pushed further than a body can go and held. For Talus, `poses.py` has what his body does as the blow lands, `handmoves.py` where it comes from and what strikes, `handshoot.py` draws them; the plain punch has seven drawings of its own (`hand.py`). `ink.py` inks as an artist would: a few big shadow shapes, only the lines that matter, and an outline that swells on the shadow side. When each drawing is shown is in `src/view/sprites3.js`.
