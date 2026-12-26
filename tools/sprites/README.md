# How the drawn fighters are made

The game shows pictures, not this model. The model only exists here: a detailed body (13,000 points before smoothing), dressed, posed by hand, its coat moved as cloth, then photographed from five sides. Each photograph is saved as colour, as the way each point faces, and as what may be recoloured, so the game can light and recolour it live (`src/view/neon.js`, `src/view/sprites3.js`).

    python3.13 -m venv v && v/bin/pip install bpy pillow scipy
    npm pack ara3d-data@1.4.0 && mkdir body && tar xzf ara3d-data-*.tgz -C body
    v/bin/python shoot.py idle 01234; v/bin/python shoot.py run 01234; v/bin/python shoot.py punch 01234     # pictures into raw/, about two minutes
    v/bin/python pack.py ../../assets/talus-drawn                                                            # three sheets and an index

- `talus.py` body and clothes · `poses.py` the poses · `rig.py` bones · `cloth.py` the coat · `post.py` ink lines and clean-up
- The body, shirt, trousers, shoes, teeth and eyes start from MakeHuman's data (CC0, https://github.com/makehumancommunity), as packed in ara3d-data. Proportions, face, hair, coat, tie, glasses, boots' shafts and poses are ours. Blender (GPL) is only a tool; nothing of it is in the game.
