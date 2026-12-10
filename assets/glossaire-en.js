 
(() => {
  'use strict';
  if (window.__glossaireTinyMoon) return;
  window.__glossaireTinyMoon = true;

  
  const G = {
    warg: {t: "WARG", m: ["WARG"], c: "Warped Alignment of Reprojected Graphs: the localization method of the arXiv paper 2606.10602. It finds the position of a lunar rover by comparing its camera image with a map seen from above. Here, our “teacher”.",
      l: `<p><b>The acronym.</b> <i>Warped Alignment of Reprojected Graphs</i>. The “graph” is the set of points chosen in the rover image (the <span data-g="noeud">nodes</span>); “reprojected”: each point is carried over onto the map seen from above; “aligned”: we look for the position where these points fit the map best. Source: abstract of the paper (<code>2606.10602v1-WARG.pdf</code>).</p> <p><b>The problem.</b> On the Moon, there is no GPS. The rover has a camera that looks ahead, at ground level, and we have an image of the terrain seen from above, taken from orbit (the “satellite map”). WARG answers the question: <i>at which point of this map is the rover?</i></p> <p><b>How.</b> (1) A large pre-trained vision network, <span data-g="dinov3">DINOv3</span>, describes both images. (2) A <span data-g="dpt">DPT head</span> turns this coarse description into fine maps. (3) In the rover image, WARG chooses 64 points per scale, the <span data-g="noeud">nodes</span>. (4) Thanks to the <span data-g="profondeur">depth</span> and the camera orientation, it knows where each node would land on the map if the rover stood at a given place. (5) It tries 65 536 candidate positions (<span data-g="grille">grid</span> of 256 × 256 over 100 m) and keeps the one where the nodes look most like the map (<span data-g="matching">matching</span>).</p> <p><b>Figures.</b> 305 M parameters, of which 303 M for DINOv3 (frozen) and 1.56 M for the heads. On Moon_8: median 0.28 m, 99.1% of pairs under 3 m.</p>`, v: ["dinov3", "dpt", "noeud", "matching", "mcuwarg"]},
    mcuwarg: {t: "MCU-WARG", m: ["MCU-WARG"], c: "MicroController Unit + WARG: our students. It is WARG with its large DINOv3 encoder replaced by a small convolutional network, to target a microcontroller.",
      l: `<p><b>The acronym.</b> <i>MicroController Unit</i> (see <span data-g="mcu">MCU</span>) joined to <span data-g="warg">WARG</span>: “WARG for a small chip”.</p> <p>Family of models of this project. We keep the <span data-g="dpt">DPT head</span>, the <span data-g="noeud">node</span> generator and the <span data-g="matching">matching</span> of WARG, and we replace the DINOv3 encoder (303 M) with a <span data-g="cnn">CNN</span> of the <span data-g="mobilenetv2">MobileNetV2</span> type.</p><p>Sizes: 9.9 M, 3.37 M, 1.01 M, 758 k, 478 k parameters. They are trained by <span data-g="distillation">distillation</span> in cascade: 305 M → 3.37 M → smaller. Table <code>ARCHITECTURES</code> of <code>search_mcu_warg.py</code>.</p>`, v: ["distillation", "mcu", "warg"]},
    dpt: {t: "DPT (DPT head)", m: ["DPTHead", "DPT"], c: "Dense Prediction Transformer: module that turns the coarse description of the encoder (one vector per square of 16 pixels) into fine maps, down to one cell per pixel.",
      l: `<p><b>The acronym.</b> <i>Dense Prediction Transformer</i>, paper by Ranftl, Bochkovskiy and Koltun (ICCV 2021). “Dense” means: one prediction for each pixel (instead of a single answer for the whole image).</p> <p><b>What a “head” is.</b> A network is often made of a large <span data-g="encodeur">encoder</span> that describes the image, and a small “head” placed on top of it for a specific task.</p> <p><b>The problem it solves.</b> DINOv3 cuts the image into squares of 16 × 16 pixels (<span data-g="patch">patches</span>) and gives one vector per square. That is too coarse to localize within 0.39 m. The DPT head takes the outputs of 4 layers of the encoder (the high ones describe the overall meaning, the low ones the details), upsamples them and fuses them step by step, from coarse to fine.</p> <p><b>In WARG.</b> It produces descriptor maps at <span data-g="pas">strides</span> 1, 2, 4 and 8: each cell carries 8 numbers that describe the ground at that place, plus a reliability weight. It has 64 channels and is part of the 1.56 M parameters “outside DINOv3”. In the students, this is where most of the computation is.</p>`, v: ["dinov3", "vit", "pas", "warg"]},
    dinov3: {t: "DINOv3", m: ["DINOv3-L", "DINOv3", "DINOv2", "DINO"], c: "self-DIstillation with NO labels, version 3: large vision network from Meta (2025), trained without labels on 1.7 billion images. It is the “eye” of WARG: 303 M parameters, frozen.",
      l: `<p><b>The acronym.</b> <i>self-DIstillation with NO labels</i>. v3 = third version.</p> <p><b>What it is.</b> A <span data-g="vit">ViT</span> (transformer for images) published by Meta in 2025. DINO comes from <i>self-DIstillation with NO labels</i>: it learned <b>without labels</b>. It is shown two distorted versions of the same image and must produce similar descriptors. The result is a general-purpose “eye” that describes, for each square of 16 pixels, what can be seen there (texture, shape, relief).</p> <p><b>In WARG.</b> ViT-L version (“large”): 303 154 176 parameters, i.e. 99.5% of the model. It is <span data-g="geler">frozen</span>: WARG does not modify it. Its tokens are read at 4 internal layers, which are passed to the <span data-g="dpt">DPT head</span>.</p> <p><b>Why replace it.</b> It weighs 1.2 GB in <span data-g="fp32">FP32</span> and its attention costs the square of the number of patches: impossible on a <span data-g="mcu">microcontroller</span>. Hence the <span data-g="mcuwarg">MCU-WARG</span> students.</p> <p>DINOv2 is the previous version (2023).</p>`, v: ["vit", "transformer", "jepa", "geler"]},
    transformer: {t: "Transformer", m: ["transformers", "transformer", "Transformer"], c: "Type of network where each element (token) looks at all the others thanks to “attention”. Very powerful, but the cost grows with the square of the number of elements.",
      l: `<p>Invented in 2017 for translation. It processes a sequence of elements, the <span data-g="token">tokens</span>. For an image, each square of 16 × 16 pixels (<span data-g="patch">patch</span>) becomes a token: a vector of about 1 000 numbers. An image of 1 024 px gives 64 × 64 = 4 096 tokens.</p> <p>At each layer, <b>attention</b> lets each token consult all the others and borrow information from them according to their relevance. A crater patch can thus “see” a shadow at the other end of the image.</p> <p><b>Cost.</b> Each token is compared with all the others: 2 times more pixels per side → 4 times more tokens → 16 times more attention. A <span data-g="cnn">CNN</span>, by contrast, costs only 4 times more.</p>`, v: ["vit", "token", "cnn"]},
    vit: {t: "ViT", m: ["ViT-L", "ViT-H", "ViT-g", "ViT-S", "ViT-B", "ViT"], c: "Vision Transformer: a transformer that reads an image cut into squares of pixels. Sizes S, B, L (~300 M), H, g.",
      l: `<p><b>The acronym.</b> <i>Vision Transformer</i> (2020): a transformer for images. The image is cut into <span data-g="patch">patches</span> (here 16 × 16 pixels), each becomes a <span data-g="token">token</span>, and a <span data-g="transformer">transformer</span> processes them. The letters give the size: S (small), B (base), L (<i>large</i>, ~300 M parameters, the one of WARG), H (<i>huge</i>), g (<i>giant</i>).</p>`, v: ["transformer", "dinov3"]},
    cnn: {t: "CNN (convolutional network)", m: ["CNN", "convolutional", "convolution"], c: "Convolutional Neural Network: network that slides small filters (3 × 3 pixels) over the image. Cost proportional to the number of pixels: frugal, suited to small chips.",
      l: `<p><b>The acronym.</b> <i>Convolutional Neural Network</i>. Each filter reacts to a local pattern (edge, spot, texture); the following layers combine these patterns into larger patterns. The cost grows <b>linearly</b> with the number of pixels, whereas the attention of a <span data-g="vit">ViT</span> grows with its square. It is also much simpler to run on a <span data-g="mcu">microcontroller</span>. Our students use a CNN of the <span data-g="mobilenetv2">MobileNetV2</span> type (Conv + <span data-g="bn">BatchNorm</span> + <span data-g="relu">ReLU</span> layers).</p>`, v: ["mobilenetv2", "bn", "transformer"]},
    mobilenetv2: {t: "MobileNetV2", m: ["MobileNetV2"], c: "Family of convolutional networks designed in 2018 for phones: very little computation per pixel. Model of our students.",
      l: `<p>Convolutional network from Google (2018). Its basic block (“inverted block”, <code>InvertedBlock</code> in our code) first widens the channels, applies a filter to each channel separately (very cheap), then narrows them again. Result: few multiplications per pixel.</p>`, v: ["cnn", "mcuwarg"]},
    bn: {t: "BatchNorm (BN)", m: ["BatchNorm", "BN"], c: "Batch Normalization: layer that re-centers the values with means measured during training. Fragile: an image 2 times darker makes our students drop to 0%.",
      l: `<p><b>The acronym.</b> <i>Batch Normalization</i>. In a network, intermediate values can drift towards very large or very small numbers. BatchNorm re-centers them (mean 0, deviation 1) with a mean and a deviation <b>measured on the training images</b>, then frozen for use.</p> <p><b>The flaw found here.</b> If the test image is 2 times darker than the training ones, these means no longer match: the whole network is shifted and the success rate drops to 0%. Remedies tried: “frozen BN” (<code>--freeze-bn</code>: statistics computed once on 256 pairs then locked during <span data-g="affinage">fine-tuning</span>) and light <span data-g="augmentation">augmentation</span> (<code>--lighting</code>).</p> <p>The teacher does not have this problem: its encoder uses <span data-g="layernorm">LayerNorm</span>.</p>`, v: ["layernorm", "augmentation"]},
    layernorm: {t: "LayerNorm", m: ["LayerNorm"], c: "Normalization computed on each image for itself. Insensitive to overall brightness, unlike BatchNorm.",
      l: `<p><i>Layer Normalization.</i> It re-centers the values with the mean and deviation of the current image, not with training statistics. A darker image is therefore re-centered like the others. Used in transformers, hence in DINOv3.</p>`, v: ["bn"]},
    relu: {t: "ReLU", m: ["ReLU6", "ReLU"], c: "Rectified Linear Unit: function that replaces negative numbers with 0. This is what lets the network do something other than linear computations.",
      l: `<p><b>The acronym.</b> <i>Rectified Linear Unit</i>. −3 becomes 0, 2 stays 2. ReLU6: same thing, but capped at 6 (useful for quantization).</p>`},
    noeud: {t: "Node", mot: 1, m: ["nodes", "node"], c: "Point chosen by WARG in the rover image (64 per scale, 256 in all), with 8 numbers that describe it and a reliability weight.",
      l: `<p>The node generator looks at the maps of the <span data-g="dpt">DPT head</span> and keeps, at each scale, the 64 points judged most useful. To avoid 10 points stuck on the same rock, it keeps only the local maxima (<span data-g="nms">NMS</span>). Together they form a “graph”, hence “graph alignment” in the title of the paper.</p> <p>Each node is then projected onto the satellite map thanks to the <span data-g="profondeur">depth</span> and the camera orientation, for each candidate position (<span data-g="matching">matching</span>).</p>`, v: ["matching", "nms"]},
    matching: {t: "Matching", mot: 1, m: ["matching"], c: "The final step of WARG: try 65 536 candidate positions, score each by the resemblance between nodes and map, keep the best.",
      l: `<p>WARG does not compute the position with a formula. For each candidate position of the <span data-g="grille">grid</span>:</p><ol><li>it places the 256 <span data-g="noeud">nodes</span> on the satellite map (thanks to the depth and the camera orientation);</li><li>it compares the descriptor of each node with that of the map at this place (<span data-g="cosinus">cosine similarity</span>);</li><li>it weights by reliability and sums.</li></ol><p>The best score wins (<code>argmax</code>, <code>warg.py:180-206</code>). Almost no parameters, but it is the longest computation on <span data-g="cpu">CPU</span> (~10.5 s out of ~11 s per pair). Hence the “coarse-then-fine matching”: 1 position in 4 first, then refinement around the 8 best, i.e. 12 times fewer positions.</p>`, v: ["grille", "noeud", "cosinus"]},
    grille: {t: "Search grid", mot: 1, m: ["search grid", "grid"], c: "The set of candidate positions tested on the terrain: 256 × 256 over a square of 100 m at test time, i.e. one every 0.39 m. Nothing to do with pixels.",
      l: `<p>At test time (Moon_7, Moon_8), the grid is centered on the initial estimate, which is off by at most 50 m: 100 m per side, 65 536 candidates, spaced 100 / 255 ≈ 0.39 m apart. The precision cannot be better than this spacing. During training, it only serves to compute the loss: 4 grids of 32 × 32 centered on the true position, plus the true position itself.</p>`, v: ["matching"]},
    pas: {t: "Stride", m: ["stride", "strides"], c: "Number of pixels covered by one cell of a map, in each direction. Stride 8 = one cell for 8 × 8 pixels.",
      l: `<p>WARG builds a map at each of the strides 1, 2, 4 and 8 (<code>self.strides</code>, <code>warg.py:33</code>). At stride 1, the map has the size of the image (1 024 × 1 024 cells).</p>`},
    cosinus: {t: "Cosine similarity", m: ["cosine similarity", "cosine", "cosine_similarity"], c: "Measure of resemblance between two vectors: 1 = same direction, 0 = unrelated, −1 = opposite.",
      l: `<p>We compare the direction of two lists of numbers, without taking their length into account. WARG uses it to compare the descriptor of a rover node with that of the satellite map.</p>`},
    nms: {t: "NMS", m: ["NMS"], c: "Non-Maximum Suppression: a point is kept only if it is the best in its neighborhood, to avoid duplicates.",
      l: `<p><b>The acronym.</b> <i>Non-Maximum Suppression</i>. On a hill, only the summit is kept, not the points on the slope.</p> <p>Used by the <span data-g="noeud">node</span> generator, and by the coarse → fine matching (local maxima within ± 2 cells).</p>`},
    encodeur: {t: "Encoder", mot: 1, m: ["encoders", "encoder"], c: "The part of the network that “describes” the image as vectors. In WARG it is DINOv3 (303 M); in our students, a small CNN.",
      l: `<p>The encoder turns pixels into descriptors (one vector per area of the image). The <span data-g="dpt">heads</span> placed on top use them for a specific task. In WARG, it accounts for 99.5% of the parameters: it is the part that was worth replacing first.</p>`, v: ["dinov3", "cnn"]},
    token: {t: "Token", mot: 1, m: ["tokens", "token"], c: "Element processed by a transformer. For an image: a vector that describes a square of 16 × 16 pixels. (In “handover at 150 K”, they are pieces of text read by the agent.)",
      l: `<p>An image of 1 024 px gives 64 × 64 = 4 096 tokens in DINOv3 (stride 16).</p>`, v: ["transformer", "patch"]},
    patch: {t: "Patch", mot: 1, m: ["patches", "patch"], c: "Small square of the image (16 × 16 pixels for DINOv3) that becomes a token.",
      l: `<p>The <span data-g="vit">ViT</span> cuts the image into regular patches; each is turned into a vector (<span data-g="token">token</span>).</p>`},
    professeur: {t: "Teacher", mot: 1, m: ["teacher", "teachers"], c: "The large model being imitated: WARG 305 M, retrained locally. Always in the first row of the comparisons.",
      l: `<p>In <span data-g="distillation">distillation</span>, the teacher is the model that is already good and heavy; the <span data-g="eleve">student</span> learns to imitate it. Here, WARG 305 M. On Moon_8: 0.28 / 0.74 / 0.75 m (median / mean / P95), 99.1% under 3 m, 97.3% under 1 m.</p>`, v: ["distillation", "eleve"]},
    eleve: {t: "Student", mot: 1, m: ["students", "student"], c: "Small model trained to imitate the teacher. Here the MCU-WARG (3.37 M, 1 M, 758 k…).",
      l: `<p>See <span data-g="distillation">distillation</span> and <span data-g="mcuwarg">MCU-WARG</span>.</p>`, v: ["distillation", "mcuwarg"]},
    distillation: {t: "Distillation", mot: 1, m: ["distillation", "distilled"], c: "Training a small network (the student) to imitate a large one (the teacher), instead of training it alone from scratch. Like an apprentice who copies the master's sketches, then takes an exam.",
      l: `<p><b>The idea.</b> A great painter has an apprentice. The apprentice watches the master's sketches, step by step, and tries to make the same ones. Then he takes an exam: painting alone. Here, the master is WARG 305 M; the apprentice is a small <span data-g="cnn">CNN</span>.</p> <p><img src="../assets/distillation-debutant.svg" alt="Diagram: same image, 4 teacher maps and 4 student maps compared by 1 − cosine; final exam NLL." style="width:100%;height:auto"></p> <p><b>Detailed version, step by step:</b> <a href="explication.html#pertes-schema">chapter 2f</a> (computation of each loss and interactive diagram of the whole architecture for each step).</p> <p><b>1. The sketches.</b> We read 4 <span data-g="cartes">intermediate feature maps</span> of the teacher's encoder (blocks 5, 12, 18, 24 of DINOv3-L; 64 × 64 squares of 1 024 numbers). The student outputs 4 as well, passed through an <span data-g="adaptateur">adapter</span>. For each square: 1 − <span data-g="cosinus">cosine</span>. Rover and satellite: 8 comparisons.</p> <p><b>2. The exam.</b> The <span data-g="nll">NLL</span>: did the true position receive a high probability?</p> <p><b>3. The grade.</b> Step 1 (305 M → 3.37 M): NLL + 4.0 × imitation. Step 2 (3.37 M → 1 M, 758 k): we add + 1 × <span data-g="kl">KL</span> on the scores, at <span data-g="temperature">temperature</span> T = 2.</p> <p><b>Stop of the 3.37 M at epoch 5 of 10.</b> Rule: stop as soon as the median, mean and P95 of Moon_7 are all under 1 m. At epoch 5: 0.254 / 0.502 / 0.658 m. Why the rule was added: not found. Epochs 6 to 10: not tested, and will not be tested. Details: section “2a” of the Explanation page.</p>`, v: ["professeur", "eleve", "cartes", "nll", "kl", "fitnets", "affinage"]},
    affinage: {t: "Fine-tuning", mot: 1, m: ["fine-tuning", "fine-tuned"], c: "Taking an already trained model and continuing for a few epochs with a small step size, often with augmentations.",
      l: `<p>Here: <code>--initial-weights</code>, 4 <span data-g="epoque">epochs</span>, <span data-g="lr">lr</span> 3e-5, with <code>--freeze-bn</code>, <code>--lighting</code> (random lighting) and <code>--occlusion</code> (“mask”: black rectangle covering 10 to 35% of the image).</p>`, v: ["augmentation", "bn"]},
    augmentation: {t: "Augmentation", mot: 1, m: ["augmentations", "augmentation"], c: "Modifying the training images at random (darker, black rectangle…) so that the network learns not to rely on them.",
      l: `<p>“+ mask” = occlusion by a random black rectangle. “lighting” = random gain and gamma on the rover image.</p>`},
    epoque: {t: "Epoch", mot: 1, m: ["epochs", "epoch"], c: "One complete pass over all the training pairs. “6 epochs” = each pair seen 6 times.",
      l: `<p>After each epoch, we evaluate on Moon_7 (and Moon_8) and save the weights. The “best model” is the one from the best epoch on Moon_7.</p>`},
    lr: {t: "Learning rate (lr)", m: ["lr", "learning rate"], c: "learning rate: the size of each small correction step of the parameters. 1e-5 = 0.00001.",
      l: `<p><b>The acronym.</b> <i>learning rate</i>.</p> <p>Too large, the network oscillates; too small, it learns nothing. <code>--lr-warg</code>: the one of the WARG heads. Warm-up (<i>warmup</i>): start small, then increase.</p>`},
    lusnar: {t: "LuSNAR", m: ["LuSNAR"], c: "Acronym not expanded in the sources read (WARG paper). Simulated lunar dataset: rover images, depth, orientation, maps seen from above. Scenes Moon_1 to Moon_9.",
      l: `<p><b>The acronym.</b> Not expanded in the sources read (WARG paper, <code>2606.10602v1-WARG.pdf</code>). We use it as a proper name.</p> <p>Since everything is simulated, the true position, the true distance of each pixel and the true orientation are known exactly. Split: training Moon_1-6 and 9 (10 020 pairs); validation <span data-g="moon">Moon_7</span> (1 625); test <span data-g="moon">Moon_8</span> (1 346).</p>`},
    moon: {t: "Moon_7, Moon_8", mot: 1, m: ["Moon_7", "Moon_8"], c: "Moon_7: validation scene (1 625 pairs), used to choose the best epoch. Moon_8: test scene (1 346 pairs), never seen, used to report the result.",
      l: `<p>Choosing on Moon_8 and then reporting its score on Moon_8 would be involuntary cheating: we choose on Moon_7, we report on Moon_8.</p><p><b>The 5 measures</b>: median, mean, <span data-g="p95">P95</span>, % under 3 m, % at 1 m or less.</p>`, v: ["p95"]},
    p95: {t: "P95", m: ["P95", "P90"], c: "95th percentile: 95% of the errors are smaller than this value. Measure of the “almost worst case”.",
      l: `<p><b>The acronym.</b> <i>Percentile 95</i> (95th percentile). The 1 346 errors of Moon_8 are sorted from smallest to largest; the P95 is the value at rank 95%.</p> <p>The median ignores rare failures, the mean is very sensitive to them (an error of 500 m over 1 000 pairs adds 0.5 m), the P95 tells where the worst 5% start. P90: same thing at 90%.</p>`},
    fp32: {t: "FP32", m: ["FP32", "fp32"], c: "Floating Point 32 bits: floating-point number on 32 bits (4 bytes), the standard format. 305 M parameters × 4 bytes ≈ 1.22 GB.",
      l: `<p><b>The acronym.</b> <i>Floating Point 32 bits</i>: “32-bit floating point”. It is the normal format for training. Each number takes 4 bytes.</p><p>Size of a model = number of parameters × 4 bytes. 305 M × 4 ≈ 1.22 GB.</p>`, v: ["int8", "fp16"]},
    fp16: {t: "fp16, autocast", m: ["fp16", "FP16", "autocast"], c: "Floating Point 16 bits: floating-point numbers on 16 bits, to compute faster on GPU. Autocast: PyTorch chooses 16 or 32 bits depending on the operation.",
      l: `<p><b>The acronym.</b> <i>Floating Point 16 bits</i>: floating point on 16 bits (2 bytes). Half the space of FP32, faster on a graphics card, slightly less precise.</p><p><b>Autocast</b>: PyTorch switches by itself to 16 bits for the operations that handle it well, and keeps 32 bits for the others.</p>`},
    int8: {t: "int8", m: ["int8", "Int8", "INT8"], c: "integer 8 bits: integer on 8 bits (256 possible values). 4 times smaller than FP32; a little rounding error.",
      l: `<p><b>The acronym.</b> <i>integer 8 bits</i>: “8-bit integer”. Only 256 possible values, from −128 to 127.</p> <p>“Simulated int8”: we round, then recompute in FP32 (measures the precision, not the speed). “Real int8”: execution really in integers via <span data-g="onnx">ONNX</span>. Here post-training int8 costs only 0.3 point.</p>`, v: ["quantification", "ptq", "qat"]},
    quantification: {t: "Quantization", mot: 1, m: ["quantization", "quantized"], c: "Rounding the numbers of the network to shorter integers (8 or 4 bits) to reduce the size and speed things up.",
      l: `<p>Two ways: <span data-g="ptq">PTQ</span> (after training) and <span data-g="qat">QAT</span> (by retraining). Notations <span data-g="w8a8">W8A8</span>, <span data-g="w8a8">W4A8</span>: bits of the weights and of the activations.</p>`, v: ["ptq", "qat", "int8"]},
    ptq: {t: "PTQ", m: ["PTQ"], c: "Post-Training Quantization: rounding an already trained network, without retraining it. Tuned here on 133 pairs (calibration).",
      l: `<p><b>The acronym.</b> <i>Post-Training Quantization</i>. We take the finished network and round its numbers. To know how to round, we pass a few images through it and look at the range of values: that is calibration.</p>`, v: ["quantification", "qat"]},
    qat: {t: "QAT", m: ["QAT"], c: "Quantization-Aware Training: retraining while simulating the rounding so that the network gets used to it. Here: no gain.",
      l: `<p><b>The acronym.</b> <i>Quantization-Aware Training</i>. During training, the rounding is simulated; the network learns to tolerate it. More expensive than <span data-g="ptq">PTQ</span>.</p>`, v: ["quantification", "ptq"]},
    w8a8: {t: "W8A8, W4A8", m: ["W8A8", "W4A8", "W4A4"], c: "Weights 8 bits, Activations 8 bits: W = weights, A = activations (values computed along the way); the digit = number of bits. W4A8: weights on 4 bits, activations on 8.",
      l: `<p><b>The acronym.</b> <i>Weights 8 bits, Activations 8 bits</i>. The weights are the learned numbers, stored in the file. The activations are the numbers computed for an image, during its pass through the network.</p>`},
    elagage: {t: "Pruning", mot: 1, m: ["pruning", "pruned"], c: "Setting to zero the weights judged useless. Unstructured (scattered zeros): neither the file nor the computation shrinks without special hardware.",
      l: `<p>Tried here: global magnitude 50% (+ 4 epochs) and <span data-g="wanda">Wanda</span>. Since the zeros are scattered, the dense file keeps the same size and the same computation time: topic closed.</p>`, v: ["wanda"]},
    wanda: {t: "Wanda", m: ["Wanda"], c: "Pruning method (Sun et al., ICLR 2024) that judges a weight by its value multiplied by the size of the activations it receives.",
      l: `<p>Name taken from “Pruning by Weights and activations”. Here, worse than magnitude pruning.</p>`},
    onnx: {t: "ONNX", m: ["ONNX"], c: "Open Neural Network Exchange: standard file format to run a network outside PyTorch (CPU, real int8…).",
      l: `<p><b>The acronym.</b> <i>Open Neural Network Exchange</i>. The PyTorch network is exported to this format, then another engine runs it, for example in real int8 on CPU.</p>`},
    gmac: {t: "GMAC", m: ["GMAC", "MAC"], c: "Giga Multiply-ACcumulate: one billion “multiply then add” operations. Measure of the computation for one image.",
      l: `<p><b>The acronym.</b> <i>Giga Multiply-ACcumulate</i>: G = billion; MAC = “multiply then add” (a × b + c). It is the basic operation of a network. Counting the MACs of an image gives the computation, whatever the machine.</p>`},
    mcu: {t: "MCU (microcontroller)", m: ["microcontrollers", "microcontroller", "MCU"], c: "MicroController Unit: tiny, cheap chip (processor + a few hundred KB of memory). The smallest target of the assignment.",
      l: `<p><b>The acronym.</b> <i>MicroController Unit</i>. Found in a washing machine or a remote control.</p> <p>Targeted examples: <span data-g="stm32">STM32F746</span> (320 KB of RAM) and STM32H7 (2 MB of flash, 1.18 MB of RAM). Often, what blocks is not the number of parameters, but the <b>activation peak</b>: the largest working memory needed at any one moment.</p>`, v: ["stm32"]},
    stm32: {t: "STM32H7, F746", m: ["STM32H7", "STM32F746", "F746"], c: "Microcontrollers from STMicroelectronics. F746: 320 KB of RAM. STM32H7 (H7B3): 2 MB of flash, 1.18 MB of RAM.",
      l: `<p>Product names from STMicroelectronics, not acronyms to expand. The RAM (320 KB for the F746) is the limit that matters: the largest intermediate computation of the network must fit in it.</p>`},
    gpu: {t: "GPU", m: ["GPU"], c: "Graphics Processing Unit (graphics card): performs thousands of computations in parallel, tens of times faster than a CPU for neural networks.",
      l: `<p><b>The acronym.</b> <i>Graphics Processing Unit</i>. Designed for video games, it performs the same small computation on thousands of numbers at once. That is exactly what a neural network needs.</p>`, v: ["cpu", "vram", "l40s"]},
    cpu: {t: "CPU", m: ["CPU"], c: "Central Processing Unit: the main processor of the computer; versatile, few computations in parallel.",
      l: `<p><b>The acronym.</b> <i>Central Processing Unit</i>. A few very versatile cores. The “CPU” latencies of this project show the speed without a graphics card.</p>`},
    vram: {t: "VRAM", m: ["VRAM"], c: "Video Random Access Memory: the RAM of the graphics card.",
      l: `<p><b>The acronym.</b> <i>Video Random Access Memory</i>. The model, the images and the intermediate computations must fit in it, otherwise the computation stops (“out of memory”).</p>`},
    rss: {t: "RSS", m: ["RSS"], c: "Resident Set Size: the RAM actually occupied by a program.",
      l: `<p><b>The acronym.</b> <i>Resident Set Size</i>. It is the RAM that a program really occupies at a given moment.</p>`},
    l40s: {t: "L40S, H200", m: ["L40S", "H200"], c: "NVIDIA graphics cards of the Engaging supercomputer. L40S: 46 GB usable. H200: newer and more powerful model.",
      l: `<p>NVIDIA product names, not acronyms to expand. The large trainings of this project run on these cards, on <span data-g="engaging">Engaging</span>.</p>`, v: ["engaging"]},
    engaging: {t: "Engaging", m: ["Engaging"], c: "The MIT supercomputer (ORCD). Used for the large trainings; “jobs” are submitted to it via Slurm.",
      l: `<p>Connection over <span data-g="ssh">SSH</span>. Agreed limits: 2 GPUs at a time, 6 h per job. The results are written under <code>~/tinymoon-backups</code> and then copied back.</p>`, v: ["slurm", "l40s"]},
    slurm: {t: "Slurm", m: ["Slurm"], c: "The queue manager of Engaging: a computation (job) is submitted to it, and it launches it when a GPU is free.",
      l: `<p>Each job has a number. States: PENDING (waiting), RUNNING (in progress), COMPLETED (finished), FAILED (failed). Preemptible queue: the job can be interrupted if a priority computation arrives; hence <code>resume.pth</code>.</p>`},
    ssh: {t: "SSH", m: ["SSH"], c: "Secure Shell: encrypted connection to a remote machine, from the command line.",
      l: `<p><b>The acronym.</b> <i>Secure Shell</i>. Used here to connect to Engaging to launch computations and copy the results back.</p>`},
    tdd: {t: "TDD", m: ["TDD"], c: "Test-Driven Development: first write a test that fails, then the minimal code that makes it pass.",
      l: `<p><b>The acronym.</b> <i>Test-Driven Development</i>. Three steps: write a test that fails; write the minimum of code to make it pass; clean up.</p>`},
    ema: {t: "EMA", m: ["EMA"], c: "Exponential Moving Average: exponential moving average of the weights during training; often more stable than the weights of the last moment.",
      l: `<p><b>The acronym.</b> <i>Exponential Moving Average</i>. A smoothed copy of the weights is kept: at each step, the copy keeps almost all of the old copy and takes a very small part of the current weights. The jolts of training fade away.</p>`},
    cka: {t: "CKA", m: ["CKA"], c: "Centered Kernel Alignment: score from 0 to 1 of the resemblance between what two networks (student and teacher) “see”.",
      l: `<p><b>The acronym.</b> <i>Centered Kernel Alignment</i>. The same images are shown to both networks. If the images that look alike for one also look alike for the other, the score is close to 1.</p>`},
    acp: {t: "PCA", m: ["ACP", "PCA"], c: "Principal Component Analysis (French ACP): summarizes vectors into 3 numbers to display them in colors (red, green, blue).",
      l: `<p><b>The acronym.</b> <i>Principal Component Analysis</i> (in French: <i>Analyse en Composantes Principales</i>, ACP). Each square of the image is described by hundreds of numbers. PCA finds the 3 directions in which these numbers change the most. They are displayed in red, green and blue: two areas of the same color are “seen” the same way by the network.</p>`},
    rmse: {t: "RMSE", m: ["RMSE"], c: "Root Mean Square Error: square root of the mean of the squared errors; strongly penalizes large errors.",
      l: `<p><b>The acronym.</b> <i>Root Mean Square Error</i>. Each error is squared, the mean is taken, then the square root. Squared, an error of 10 m weighs 100 times more than an error of 1 m.</p>`},
    adamw: {t: "AdamW", m: ["AdamW"], c: "Adaptive Moment estimation with decoupled Weight decay: optimizer, the rule that corrects the parameters at each step, with a step size adapted to each one.",
      l: `<p><b>The acronym.</b> <i>Adaptive Moment estimation with decoupled Weight decay</i>. Adam remembers the average direction of the recent corrections (the “moment”) and adapts the step size for each parameter. The W adds a slight pull of the weights towards zero, applied separately.</p>`},
    tflop: {t: "TFLOP", m: ["TFLOP", "TFLOPS"], c: "Tera FLoating-point OPerations: a trillion floating-point operations.",
      l: `<p><b>The acronym.</b> <i>Tera FLoating-point OPerations</i>: T = a trillion; FLOP = operation on floating-point numbers. TFLOPS (with S) = per second: the speed of a chip.</p>`},
    sha: {t: "SHA256", m: ["SHA256SUMS", "SHA256", "sha256"], c: "Secure Hash Algorithm 256 bits: digital fingerprint of a file; changing a single byte changes the fingerprint. Used to check that a copy is intact.",
      l: `<p><b>The acronym.</b> <i>Secure Hash Algorithm 256 bits</i>. It summarizes any file into 64 characters. Here, it proves that a weights file really is the one of a given run.</p>`},
    nll: {t: "NLL (negative log-likelihood)", m: ["NLL", "nll"], c: "Negative Log-Likelihood (“minus the logarithm of the probability”): the grade of the final exam of WARG. It is small when the model gives a high probability to the true position.",
      l: `<p><b>The acronym.</b> <i>Negative Log-Likelihood</i>.</p> <p><b>Like a bet.</b> The model spreads 100 chips over the possible positions. All the chips on the right cell: loss 0. Almost no chips on it: very large loss.</p> <p><b>The computation.</b> The scores of the candidate positions go through a <span data-g="temperature">softmax</span>, which turns them into probabilities. Loss = −log(probability of the true position). The true position is candidate 0 of the list. Mean over the images, then sum over the scales (<code>warg.py:208-231</code>).</p> <p><b>Examples.</b> Probability 1 → loss 0. Probability 0.5 → 0.69. Probability 0.01 → 4.6.</p>`, v: ["temperature", "logit", "distillation"]},
    kl: {t: "KL (Kullback-Leibler divergence)", m: ["Kullback-Leibler", "KL", "kl_div"], c: "Kullback-Leibler: measure of the gap between two probability distributions. Here: how much the bets of the student differ from those of the teacher.",
      l: `<p><b>The acronym.</b> <i>Kullback-Leibler</i>: the names of the two mathematicians who defined it.</p> <p><b>Like a bet.</b> The teacher says: “a lot here, a little there, almost nothing elsewhere”. The student must learn to say the same thing, not only to find the right cell. The KL is 0 when the two distributions are identical.</p> <p><b>Here.</b> Step 2 only (3.37 M → 1 M and 758 k): the loss receives + 1 × KL between the scores of the teacher and those of the student, at <span data-g="temperature">temperature</span> T = 2 (<code>score_loss</code>, <code>search_mcu_warg.py:482-489</code>).</p>`, v: ["temperature", "nll", "distillation"]},
    temperature: {t: "Softmax and temperature", mot: 1, m: ["temperature", "softmax", "log_softmax"], c: "The softmax turns raw scores into probabilities that sum to 100%. The temperature T softens them: the larger T is, the closer the probabilities get.",
      l: `<p><b>Softmax.</b> Each score becomes e<sup>score</sup>, then we divide by the sum. The largest score takes almost everything.</p> <p><b>Temperature.</b> The scores are first divided by T. Example from the course (Lec09): scores (5, 1) → 0.982 / 0.017 at T = 1; 0.599 / 0.401 at T = 10. At T = 1, the student only learns “it is the first one”. At T = 10, it also learns “the second one was not absurd”. Here, T = 2 for the <span data-g="kl">KL</span> of step 2.</p> <p><b>log_softmax</b>: the logarithm of the softmax, computed in one go (more precise). It is used for the <span data-g="nll">NLL</span>.</p>`, v: ["logit", "kl", "nll"]},
    adaptateur: {t: "Adapter", mot: 1, m: ["adapters", "adapter"], c: "Small layer that changes the size of the student's vectors (192 numbers for the 3.37 M) into that of the teacher (1 024), so that they can be compared.",
      l: `<p>A French plug does not fit into an American socket: you need an adapter. Here, the 3.37 M student describes each square with 192 numbers; DINOv3-L with 1 024. Two lists of different sizes cannot be compared.</p> <p>The adapter is a <code>Linear(192 → 1024)</code> layer followed by a <span data-g="layernorm">LayerNorm</span>, one per tap: 4 in all (<code>search_mcu_warg.py:76</code>). It is the same idea as the “regressor” of <span data-g="fitnets">FitNets</span>.</p>`, v: ["cartes", "fitnets"]},
    cartes: {t: "Encoder feature maps (intermediate layers)", mot: 1, m: ["intermediate features", "intermediate layers", "intermediate layer", "intermediate maps", "feature maps"], c: "What the encoder “has in mind” halfway through: the outputs of 4 of its blocks. For DINOv3-L: blocks 5, 12, 18 and 24, each a 64 × 64 grid of vectors of 1 024 numbers.",
      l: `<p><b>Like sketches.</b> An artist makes a rough sketch, then the shapes, then the details. Seeing the sketches teaches more than seeing only the finished drawing. The maps are the teacher's sketches.</p> <p><b>The details.</b> DINOv3-L has 24 blocks. WARG reads the outputs of blocks 5, 12, 18 and 24 (<code>intermediate_layer_idx [4, 11, 17, 23]</code>, counted from 0: <code>warg-project/warg/models/DINOv3/dinov3_encoder.py:44-47</code>). Image of 1 024 px, squares of 16 px: 64 × 64 grid. Each cell: a vector of 1 024 numbers. For the rover image and for the satellite image: 4 × 2 = 8 maps to imitate.</p> <p><b>In the student.</b> 4 “taps” (<code>taps</code>, at the same stride 16) along its blocks, each passed through an <span data-g="adaptateur">adapter</span> to get the same shape (<code>search_mcu_warg.py:57-101</code>).</p>`, v: ["adaptateur", "distillation", "dinov3"]},
    fitnets: {t: "FitNets", m: ["FitNets"], c: "Distillation method (Romero et al., ICLR 2015): the student imitates an intermediate layer of the teacher, not only its final answer.",
      l: `<p>Course Lec09. The student, thinner, receives “hints” (<i>hints</i>): it must reproduce an intermediate layer of the teacher. A linear layer, the “regressor”, aligns the sizes. Our imitation of the <span data-g="cartes">maps</span> follows the same idea, with an <span data-g="adaptateur">adapter</span> and a comparison by <span data-g="cosinus">cosine</span>.</p>`, v: ["cartes", "adaptateur", "distillation"]},
    logit: {t: "Logit (raw score)", mot: 1, m: ["logits", "logit"], c: "Raw score output by the network, before being turned into a probability. It can be negative or larger than 1.",
      l: `<p>In WARG, each candidate position receives a raw score: that is its logit. The <span data-g="temperature">softmax</span> turns the set of logits into probabilities. Example from the course: logits (5, 1).</p>`, v: ["temperature", "argmax"]},
    argmax: {t: "argmax", m: ["argmax"], c: "“Argument of the maximum”: the cell that has the largest score (not the value of the score).",
      l: `<p>Scores (2, 9, 4): the maximum is 9; the argmax is the 2nd cell. WARG takes the argmax of the scores over the <span data-g="grille">grid</span>: it is the reported position (<code>warg.py:180-206</code>).</p>`, v: ["matching", "logit"]},
    mcunet: {t: "MCUNet", m: ["MCUNet"], c: "Compound name: MCU (microcontroller) + Net (network); no slide expands it. Method by Lin et al. (NeurIPS 2020): TinyNAS chooses the architecture under a memory constraint, TinyEngine runs it. Course Lec10.",
      l: `<p><b>The acronym.</b> <i>Compound name: MCU (microcontroller) + Net (network); no slide expands it.</i> Method by Lin et al. (NeurIPS 2020). It is a co-design: <span data-g="tinynas">TinyNAS</span> searches for the network, <span data-g="tinyengine">TinyEngine</span> runs it (course Lec10, <code>Lec10-MCUNet.pdf</code> p. 31 and 32).</p> <p><b>In our work.</b> The hand-designed students reuse its building block (the inverted block of <span data-g="mobilenetv2">MobileNetV2</span>), without TinyNAS or TinyEngine. Since December 9, the TinyNAS half has been done separately: step 1 computed, short runs finished, runs A and B in progress. TinyEngine: still not done. Details: <a href="/explication#reponses-mcunet">answers of the evening of December 9</a>.</p>`, v: ["mcunetv2", "tinynas", "tinyengine"]},
    mcunetv2: {t: "MCUNetV2", m: ["MCUNetV2"], c: "Compound name: MCUNet, version 2 (Lin et al., NeurIPS 2021): patch-based inference of the first stages and redistribution of the receptive field. Course Lec10 p. 51 to 72.",
      l: `<p><b>The acronym.</b> <i>Compound name: MCUNet, version 2</i> (Lin et al., NeurIPS 2021). The first stages of a CNN, at high resolution, take up the most memory. MCUNetV2 computes them piece by piece (patches), with an overlap called the halo. It then shifts the receptive field towards the following stages to limit the repeated computation (<code>Lec10-MCUNet.pdf</code> p. 54 to 64).</p> <p><b>In our work.</b> Patch-based inference is coded (<code>details_per_patches</code>, halo of 4 px) and verified exact, but no final model uses it at 1024 px.</p>`, v: ["mcunet"]},
    tinynas: {t: "TinyNAS", m: ["TinyNAS"], c: "Tiny Neural Architecture Search: the architecture search of MCUNet, in two steps. First the width and resolution are chosen under a memory constraint, then a super-network is specialized.",
      l: `<p><b>The acronym.</b> <i>Tiny Neural Architecture Search</i>: “neural architecture search for small memories”. Step 1: for each pair (width multiplier W, resolution R), keep the space whose models that fit in memory have the most FLOPs (<code>Lec10-MCUNet.pdf</code> p. 39 to 47). Step 2: a weight-sharing super-network, from which the best sub-network is extracted (p. 48).</p> <p><b>In our work.</b> The hand-designed students do not come from it: three candidates written by hand (m, l, xl), then narrow versions, also written by hand. Since December 9, TinyNAS has been done separately: step 1 computed (W = 0.4 for the encoder), step 2 in short runs finished, long runs A and B in progress (<a href="/explication#epoques-ofa">chapter 2h</a>).</p>`, v: ["nas", "mcunet"]},
    tinyengine: {t: "TinyEngine", m: ["TinyEngine"], c: "The C inference engine of MCUNet for microcontrollers: it plans the memory, computes the depthwise convolution in place, etc. Course Lec11.",
      l: `<p><b>The name.</b> Not an acronym: <i>Tiny Engine</i>. It is the execution engine of <span data-g="mcunet">MCUNet</span>, compiled for the microcontroller (course Lec10 p. 31, Lec11). It reduces the memory peak, for example by computing the depthwise convolution in place.</p> <p><b>In our work.</b> Not used: no student has run on a microcontroller.</p>`, v: ["mcunet", "mcu"]},
    efficientnet: {t: "EfficientNet", m: ["EfficientNet"], c: "Family of networks (ICML 2019): a base network, B0, found by architecture search, then scaled up into B1 to B7 by a compound scaling rule (depth, width, resolution). Course Lec07 p. 62. Not applied here.",
      l: `<p><b>The name.</b> Not an acronym: <i>Efficient Net</i>, “efficient network”. Paper “EfficientNet: Rethinking Model Scaling for Convolutional Neural Networks”, ICML 2019.</p> <p><b>Two things under one name.</b> (a) A base network, B0, found by an architecture search of the <span data-g="mnasnet">MnasNet</span> type. (b) A <b>compound scaling</b> rule (<i>compound scaling</i>): depth, width and resolution are scaled up together. A grid search finds three factors α, β and γ under the constraint α·β²·γ² ≈ 2; each step φ therefore roughly doubles the FLOPs. φ = 1, 2… gives B1 to B7. The course gives the rule and the grid (<code>Lec07-Neural-Architecture-Search-I.pdf</code> p. 62); B0 and the series B1 to B7 come from the paper.</p> <p><b>It is neither MCUNet nor TinyNAS.</b> EfficientNet <b>scales up</b> a good network to gain accuracy. <span data-g="tinynas">TinyNAS</span> looks for the best network that <b>fits</b> in the memory of a microcontroller; its step 1 plays a related role (choosing width and resolution), but under a constraint.</p> <p><b>In our work.</b> Not applied. Choice no. 10 of chapter 2b cites the slide, but what was done is a hand-made grid of three candidates (m, l, xl), with no α, β, γ factors and no FLOPs constraint. Details: <a href="/explication#reponses-mcunet">answers of the evening of December 9</a>.</p>`, v: ["mnasnet", "tinynas", "mcunet"]},
    mnasnet: {t: "MnasNet", m: ["MnasNet"], c: "Architecture search for phones by Tan et al. (CVPR 2019), which takes into account the latency measured on the device. EfficientNet-B0 comes from a search of this type. The course cites it only in its references (Lec07 p. 74).",
      l: `<p><b>The name.</b> Made of “Mobile” and “NAS” (architecture search); the slides do not expand it. Paper: <i>MnasNet: Platform-Aware Neural Architecture Search for Mobile</i>, Tan et al., CVPR 2019 (reference 12 of <code>Lec07-Neural-Architecture-Search-I.pdf</code> p. 74).</p> <p><b>The idea.</b> A <span data-g="nas">NAS</span> whose score for each candidate combines accuracy and the latency measured on a real phone. The base network of <span data-g="efficientnet">EfficientNet</span> (B0) was found by a search of this type.</p> <p><b>In our work.</b> Not used.</p>`, v: ["efficientnet", "nas"]},
    ofa: {t: "Once-for-All (OFA)", m: ["Once-for-All", "OFA"], c: "Once-for-All: method by Cai et al. (ICLR 2020). A weight-sharing supernetwork is trained only once, then sub-networks suited to each hardware are extracted from it, without retraining them from scratch. Course Lec08 p. 41.",
      l: `<p><b>The acronym.</b> <i>Once-for-All</i>. Method by Cai et al., ICLR 2020 (<code>Lec08-Neural-Architecture-Search-II.pdf</code> p. 41, “Train once, get many”).</p> <p><b>How.</b> The supernetwork contains every possible sub-network (kernel, expansion, number of blocks), and they share the same weights. It is trained by progressive shrinking: first the full network, then elastic kernel, elastic number of blocks, elastic expansion (p. 47 onwards). Then a search picks the best sub-network under a budget.</p> <p><b>In our work.</b> It is the method of step 2 of <span data-g="tinynas">TinyNAS</span> in our runs: short runs finished, long runs A and B in progress (60 supernetwork epochs, then search, then 20 of fine-tuning). Details: <a href="/explication#epoques-ofa">chapter 2h</a>.</p>`, v: ["tinynas", "nas"]},
    netaug: {t: "NetAug", m: ["NetAug"], c: "Network Augmentation (Cai et al., ICLR 2022): to train a very small network, it is embedded in wider networks that share its weights and give it extra supervision. At inference, only the small network remains. Course Lec09 p. 70 to 80.",
      l: `<p><b>The acronym.</b> <i>Network Augmentation</i>. Method by Cai et al., ICLR 2022 (<code>Lec09-Knowledge-Distillation.pdf</code> p. 70 to 80). A very small network lacks capacity: data augmentation (Mixup, AutoAugment…) hurts it instead of helping (p. 68 and 69). NetAug does the reverse: it augments the <b>model</b> during training, by placing the small network inside wider networks that share its weights.</p> <p><b>In our work.</b> Not done.</p>`, v: ["distillation"]},
    concu_main: {t: "Hand-designed (“hand-made”)", mot: 1, m: ["hand-designed", "hand-made"], c: "Student whose architecture (numbers of channels, blocks, expansion) was chosen by us, not found by TinyNAS. Training stays the same: distillation.",
      l: `<p><b>The meaning.</b> “Hand-made” and “hand-designed” mean the same thing: we wrote the student's architecture ourselves, in the <code>ARCHITECTURES</code> table of <code>search_mcu_warg.py</code>. The 1 M, the 3.37 M, the 758 k and the 500 k are hand-designed.</p> <p><b>By contrast.</b> A <span data-g="tinynas">TinyNAS</span> student has an architecture found by an automatic search in a space of MobileNetV2 blocks.</p> <p><b>What does not change.</b> Architecture and loss are two independent choices: both kinds of students are trained by <span data-g="distillation">distillation</span>. Details: <a href="/explication#reponses-tinynas-suite">answers of December 10</a>, chapter 2b.</p>`, v: ["tinynas", "distillation", "eleve"]},
    nas: {t: "NAS", m: ["NAS"], c: "Neural Architecture Search: automatic search for the architecture of a network (number of layers, channels, kernels…) instead of fixing it by hand. Course Lec07 and Lec08.",
      l: `<p><b>The acronym.</b> <i>Neural Architecture Search</i>. A space of choices is defined (layers, channels, kernels, expansion, resolution) along with a strategy to explore it (course Lec07 and Lec08). Once-for-All trains a single super-network from which sub-networks are extracted. It keeps the most important channels when it shrinks (<code>Lec08-Neural-Architecture-Search-II.pdf</code> p. 66).</p> <p><b>In our work.</b> The hand-designed students have no NAS: architectures written by hand, and small students initialized with the <i>first</i> channels of the 3.37 M, without sorting by importance. Since December 9, a NAS is in progress: <span data-g="tinynas">TinyNAS</span> with a <span data-g="ofa">Once-for-All</span> supernetwork (runs A and B).</p>`, v: ["tinynas"]},
    sram: {t: "SRAM", m: ["SRAM"], c: "Static Random-Access Memory: the fast RAM of a microcontroller (a few hundred KB). The input and output of the current layer must fit in it.",
      l: `<p><b>The acronym.</b> <i>Static Random-Access Memory</i>. On a microcontroller, the weights stay in flash, and the SRAM must hold the input activation and the output activation of the current layer. It is sized on the peak (<code>Lec10-MCUNet.pdf</code> p. 22 and 23). An STM32F746 has 320 KB of it.</p>`, v: ["mcu", "stm32"]},
  };

  
  const parMotif = new Map();
  for (const [k, e] of Object.entries(G)) {
    for (const m of e.m) {
      parMotif.set(m, k);
      if (e.mot && /^\p{Ll}/u.test(m)) parMotif.set(m[0].toUpperCase() + m.slice(1), k);
    }
  }
  const echap = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const motifs = [...parMotif.keys()].sort((a, b) => b.length - a.length);
  const RE = new RegExp(`(?<![\\p{L}\\p{N}_-])(?:${motifs.map(echap).join('|')})(?![\\p{L}\\p{N}_])`, 'gu');
  
  const EXCLUS = 'script,style,code,pre,a,button,select,option,textarea,input,label,math,title,.gl-bulle,.gl,[contenteditable]';
  const EXCLUS_CODE = EXCLUS.replace('code,pre,', '');
  const SVG = 'http://www.w3.org/2000/svg';

  
  const css = document.createElement('style');
  css.textContent = `
.gl{border-bottom:1px dotted currentColor;cursor:help;text-decoration:none}
.gl:hover,.gl:focus{background:var(--accent-soft,#e3eafb);outline:none}
svg .gl{text-decoration:underline dotted;cursor:help}svg .gl:hover,svg .gl:focus{fill:var(--accent,#2453c2)}
.gl-bulle{position:fixed;z-index:2147483646;max-width:min(26rem,90vw);padding:.6rem .75rem;border-radius:8px;
 background:var(--surface,#fff);color:var(--ink,#17202c);border:1px solid var(--line,#ccd);box-shadow:0 6px 24px rgba(0,0,0,.18);
 font:14px/1.45 system-ui,sans-serif;pointer-events:none}
.gl-bulle b{display:block;margin-bottom:.2rem}.gl-bulle small{display:block;margin-top:.35rem;opacity:.65}
.gl-bulle img{max-width:100%;max-height:16rem;display:block;margin-top:.3rem}
.gl-bulle pre{margin:.3rem 0 0;font:12px/1.35 ui-monospace,monospace;white-space:pre-wrap;max-height:14rem;overflow:hidden}
.gl-panneau{position:fixed;z-index:2147483647;top:0;right:0;bottom:0;width:min(34rem,94vw);overflow:auto;padding:1.2rem 1.4rem 3rem;
 background:var(--surface,#fff);color:var(--ink,#17202c);border-left:1px solid var(--line,#ccd);box-shadow:-8px 0 30px rgba(0,0,0,.2);
 font:15.5px/1.55 system-ui,sans-serif}
.gl-panneau h2{margin:.2rem 2rem .6rem 0;font-size:1.3rem}.gl-panneau .gl-court{font-weight:600}
.gl-panneau .gl-fermer{position:absolute;top:.8rem;right:.9rem;font-size:1.4rem;background:none;border:0;cursor:pointer;color:inherit}
.gl-panneau .gl-voir button{margin:.2rem .3rem .2rem 0;padding:.2rem .6rem;border-radius:999px;border:1px solid var(--line,#ccd);
 background:var(--accent-soft,#e3eafb);color:inherit;cursor:pointer;font:inherit;font-size:.9em}
.gl-panneau code{font-size:.9em}
a.gl-chemin{text-decoration:none;border-bottom:1px solid var(--accent,#2453c2)}a.gl-chemin::after{content:" ↗";font-size:.8em}
@media print{.gl{border:0}.gl-bulle,.gl-panneau{display:none}}`;
  document.head.appendChild(css);

  
  const bulle = document.createElement('div');
  bulle.className = 'gl-bulle';
  bulle.hidden = true;
  bulle.setAttribute('role', 'tooltip');
  document.body.appendChild(bulle);
  const placer = (el) => {
    const r = el.getBoundingClientRect();
    bulle.hidden = false;
    const b = bulle.getBoundingClientRect();
    let x = Math.min(Math.max(8, r.left), innerWidth - b.width - 8);
    let y = r.bottom + 6;
    if (y + b.height > innerHeight - 8) y = Math.max(8, r.top - b.height - 6);
    bulle.style.left = x + 'px';
    bulle.style.top = y + 'px';
  };
  const montrerTerme = (el) => {
    const e = G[el.dataset.g];
    if (!e) return;
    bulle.innerHTML = '';
    const t = document.createElement('b'); t.textContent = e.t;
    const c = document.createElement('span'); c.textContent = e.c;
    const s = document.createElement('small'); s.textContent = 'Click to learn more';
    bulle.append(t, c, s);
    placer(el);
  };
  let courant = null;  
  const cacher = () => { bulle.hidden = true; courant = null; };

  
  let panneau = null, retour = null;
  const ouvrir = (k) => {
    const e = G[k];
    if (!e) return;
    if (!panneau) {
      panneau = document.createElement('aside');
      panneau.className = 'gl-panneau';
      panneau.setAttribute('role', 'dialog');
      panneau.setAttribute('aria-label', 'Glossary');
      document.body.appendChild(panneau);
    }
    if (!panneau.isConnected || panneau.hidden) retour = document.activeElement;
    const voir = (e.v || []).filter((x) => G[x] && x !== k)
      .map((x) => `<button type="button" data-ouvrir="${x}">${G[x].t}</button>`).join('');
    panneau.innerHTML = `<button type="button" class="gl-fermer" aria-label="Close">×</button><h2></h2><p class="gl-court"></p>${e.l || ''}`
      + (voir ? `<p class="gl-voir">See also: ${voir}</p>` : '')
      + `<p><small>Press Esc to close.</small></p>`;
    panneau.querySelector('h2').textContent = e.t;
    panneau.querySelector('.gl-court').textContent = e.c;
    
    panneau.querySelectorAll('span[data-g]').forEach((s) => { s.classList.add('gl'); s.tabIndex = 0; });
    annoter(panneau);
    annoterCode(panneau);
    panneau.hidden = false;
    panneau.scrollTop = 0;
    panneau.querySelector('.gl-fermer').focus();
    cacher();
  };
  const fermer = () => {
    if (!panneau || panneau.hidden) return;
    panneau.hidden = true;
    if (retour && retour.focus) retour.focus();
  };

  
  function annoter(racine, exclus = EXCLUS) {
    const it = document.createNodeIterator(racine, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT);
    const vus = new Set();
    const textes = [];
    for (let n = it.nextNode(); n; n = it.nextNode()) {
      if (n.nodeType === 1) { if (n.tagName === 'H2') vus.clear(); continue; }
      const p = n.parentElement;
      if (!p || !n.nodeValue.trim() || p.closest(exclus)) continue;
      if (p.namespaceURI === SVG && !/^(text|tspan|textPath)$/.test(p.tagName)) continue;
      RE.lastIndex = 0;
      const coupes = [];
      for (const m of n.nodeValue.matchAll(RE)) {
        const k = parMotif.get(m[0]);
        if (G[k].mot) { if (vus.has(k)) continue; vus.add(k); }
        coupes.push([m.index, m[0], k]);
      }
      if (coupes.length) textes.push([n, coupes]);
    }
    for (const [n, coupes] of textes) {
      const f = document.createDocumentFragment();
      let i = 0;
      for (const [d, mot, k] of coupes) {
        if (d > i) f.append(n.nodeValue.slice(i, d));
        
        const svg = n.parentElement.namespaceURI === SVG;
        const s = svg ? document.createElementNS(SVG, 'tspan') : document.createElement('span');
        s.setAttribute('class', 'gl');
        s.setAttribute('data-g', k);
        s.setAttribute('tabindex', '0');
        s.textContent = mot;
        f.append(s);
        i = d + mot.length;
      }
      f.append(n.nodeValue.slice(i));
      n.replaceWith(f);
    }
  }

  
  function annoterCode(racine) {
    racine.querySelectorAll('pre, code:not(pre code)').forEach((el) => { if (!el.closest('a')) annoter(el, EXCLUS_CODE); });
  }

  
  const RE_CHEMIN = /^(?:\/|~\/)?[\p{L}\p{N}_.\-· ]+(?:\/[\p{L}\p{N}_.\-· ]*)*(?:\.(?:py|json|md|png|jpg|jpeg|svg|pdf|html|txt|log|csv|tsv|sh|yaml)(?::\d+(?:-\d+)?)?|\/)$/u;
  async function lierChemins() {
    const codes = [...document.querySelectorAll('code')].filter((c) => !c.closest('a,pre,.gl-panneau') && !c.children.length);
    const noms = [...new Set(codes.map((c) => c.textContent.trim()).filter((t) => t.length < 200 && !t.startsWith('-')
      && (t.includes('/') || /\.\w+(:\d+(-\d+)?)?$/.test(t)) && RE_CHEMIN.test(t)))];
    const connus = {};
    for (let i = 0; i < noms.length; i += 40) {
      const q = noms.slice(i, i + 40).map((n) => 'p=' + encodeURIComponent(n)).join('&');
      try {
        const r = await fetch('/api/chemins?' + q);
        if (r.ok) Object.assign(connus, await r.json());
      } catch (_) { return; }  
    }
    for (const c of codes) {
      const info = connus[c.textContent.trim()];
      if (!info) continue;
      const a = document.createElement('a');
      a.className = 'gl-chemin';
      a.href = '/fichier' + info.chemin.split('/').map(encodeURIComponent).join('/');
      a.target = '_blank';
      a.dataset.genre = info.genre;
      c.replaceWith(a);
      a.append(c);
    }
  }
  const apercus = new Map();
  async function montrerChemin(a) {
    const genre = a.dataset.genre || (/\.(png|jpe?g|gif|webp|svg)$/i.test(a.getAttribute('href')) ? 'image' : '');
    courant = a;
    const nom = decodeURIComponent(a.getAttribute('href').replace(/^\/fichier/, ''));
    bulle.innerHTML = '';
    const t = document.createElement('b');
    t.textContent = {dossier: '📁 Folder', image: '🖼 Image', texte: '📄 Text file', page: '📄 Page', pdf: '📄 PDF'}[genre] || 'Link';
    const p = document.createElement('small'); p.textContent = nom; p.style.opacity = 1; p.style.marginTop = 0;
    bulle.append(t, p);
    if (genre === 'image') {
      const i = document.createElement('img'); i.src = a.getAttribute('href'); i.alt = ''; i.onload = () => placer(a); bulle.append(i);
    } else if (genre === 'texte') {
      if (!apercus.has(nom)) {
        apercus.set(nom, fetch(a.getAttribute('href')).then((r) => r.ok ? r.text() : '').then((x) => x.split('\n').slice(0, 14).join('\n')).catch(() => ''));
      }
      const texte = await apercus.get(nom);
      if (courant !== a) return;
      const pre = document.createElement('pre'); pre.textContent = texte; bulle.append(pre);
    }
    const s = document.createElement('small'); s.textContent = genre === 'dossier' ? 'Click to open the folder (new tab)' : 'Click to open (new tab)';
    bulle.append(s);
    placer(a);
  }

  
  const lienFichier = (el) => el.closest && el.closest('a.gl-chemin, a[href^="/fichier/"]');
  document.addEventListener('mouseover', (ev) => {
    const g = ev.target.closest && ev.target.closest('.gl');
    if (g) return montrerTerme(g);
    const a = lienFichier(ev.target);
    if (a) montrerChemin(a);
  });
  document.addEventListener('mouseout', (ev) => {
    if (ev.target.closest && (ev.target.closest('.gl') || lienFichier(ev.target))) cacher();
  });
  document.addEventListener('focusin', (ev) => {
    if (ev.target.classList && ev.target.classList.contains('gl')) montrerTerme(ev.target);
  });
  document.addEventListener('focusout', cacher);
  document.addEventListener('click', (ev) => {
    const o = ev.target.closest && ev.target.closest('[data-ouvrir]');
    if (o) return ouvrir(o.dataset.ouvrir);
    if (ev.target.closest && ev.target.closest('.gl-fermer')) return fermer();
    const g = ev.target.closest && ev.target.closest('.gl');
    if (g) { ev.preventDefault(); ouvrir(g.dataset.g); }
  });
  document.addEventListener('keydown', (ev) => {
    if (ev.key === 'Escape') { cacher(); fermer(); }
    if ((ev.key === 'Enter' || ev.key === ' ') && ev.target.classList && ev.target.classList.contains('gl')) {
      ev.preventDefault(); ouvrir(ev.target.dataset.g);
    }
  });
  addEventListener('scroll', cacher, {passive: true});

  const demarrer = () => { annoter(document.body); Promise.resolve().finally(() => annoterCode(document.body)); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', demarrer); else demarrer();
})();
