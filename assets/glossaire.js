/* Glossaire des pages TinyMoon (servi par suivi_lusnar.py sur toutes les pages HTML).
   Survol (ou focus clavier) d'un terme : définition courte. Clic : panneau latéral avec l'explication longue.
   Chemins cités dans <code> : liens vers /fichier/ s'ils existent (dossier listé, image, texte), aperçu au survol.
   Sigles et noms propres : soulignés à chaque occurrence. Mots courants (cap, élève…) : première occurrence par section h2. */
(() => {
  'use strict';
  if (window.__glossaireTinyMoon) return;
  window.__glossaireTinyMoon = true;

  // m : motifs (le plus long gagne) ; c : survol ; l : explication longue (HTML) ; v : voir aussi ; mot : mot courant.
  const G = {
    warg: {t: "WARG", m: ["WARG"], c: "Warped Alignment of Reprojected Graphs (« alignement de graphes reprojetés et déformés ») : la méthode de localisation de l'article arXiv 2606.10602. Elle retrouve la position d'un rover lunaire en comparant l'image de sa caméra à une carte vue de dessus. Ici, notre « professeur ».",
      l: `<p><b>Le sigle.</b> <i>Warped Alignment of Reprojected Graphs</i> : « alignement de graphes reprojetés et déformés ». Le « graphe » est l'ensemble des points choisis dans l'image du rover (les <span data-g="noeud">nœuds</span>) ; « reprojeté » : chaque point est reporté sur la carte vue de dessus ; « aligné » : on cherche la position où ces points collent le mieux à la carte. Source : résumé de l'article (<code>2606.10602v1-WARG.pdf</code>).</p>
<p><b>Le problème.</b> Sur la Lune, il n'y a pas de GPS. Le rover a une caméra qui regarde devant lui, au ras du sol, et on dispose d'une image du terrain vue de dessus prise depuis l'orbite (la « carte satellite »). WARG répond à la question : <i>à quel point de cette carte se trouve le rover ?</i></p>
<p><b>Comment.</b> (1) Un grand réseau de vision pré-entraîné, <span data-g="dinov3">DINOv3</span>, décrit les deux images. (2) Une <span data-g="dpt">tête DPT</span> transforme cette description grossière en cartes fines. (3) Dans l'image du rover, WARG choisit 64 points par échelle, les <span data-g="noeud">nœuds</span>. (4) Grâce à la <span data-g="profondeur">profondeur</span> et à l'orientation de la caméra, il sait où chaque nœud tomberait sur la carte si le rover était à tel endroit. (5) Il essaie 65 536 positions candidates (<span data-g="grille">grille</span> 256 × 256 sur 100 m) et garde celle où les nœuds ressemblent le plus à la carte (<span data-g="matching">matching</span>).</p>
<p><b>Chiffres.</b> 305 M de paramètres, dont 303 M pour DINOv3 (gelé) et 1,56 M pour les têtes. Sur Moon_8 : médiane 0,28 m, 99,1 % des paires sous 3 m.</p>`, v: ["dinov3", "dpt", "noeud", "matching", "mcuwarg"]},
    mcuwarg: {t: "MCU-WARG", m: ["MCU-WARG"], c: "MicroController Unit + WARG : nos élèves. C'est WARG dont le grand encodeur DINOv3 est remplacé par un petit réseau convolutif, pour viser un microcontrôleur.",
      l: `<p><b>Le sigle.</b> <i>MicroController Unit</i> (« microcontrôleur », voir <span data-g="mcu">MCU</span>) accolé à <span data-g="warg">WARG</span> : « WARG pour petite puce ».</p>
<p>Famille de modèles de ce projet. On garde la <span data-g="dpt">tête DPT</span>, le générateur de <span data-g="noeud">nœuds</span> et le <span data-g="matching">matching</span> de WARG, et on remplace l'encodeur DINOv3 (303 M) par un <span data-g="cnn">CNN</span> de type <span data-g="mobilenetv2">MobileNetV2</span>.</p><p>Tailles : 9,9 M, 3,37 M, 1,01 M, 758 k, 478 k paramètres. Ils sont entraînés par <span data-g="distillation">distillation</span> en cascade : 305 M → 3,37 M → plus petits. Table <code>ARCHITECTURES</code> de <code>chercher_mcu_warg.py</code>.</p>`, v: ["distillation", "mcu", "warg"]},
    dpt: {t: "DPT (tête DPT)", m: ["DPTHead", "DPT"], c: "Dense Prediction Transformer : module qui transforme la description grossière de l'encodeur (un vecteur par carré de 16 pixels) en cartes fines, jusqu'à une case par pixel.",
      l: `<p><b>Le sigle.</b> <i>Dense Prediction Transformer</i>, article de Ranftl, Bochkovskiy et Koltun (ICCV 2021). « Dense » veut dire : une prédiction pour chaque pixel (au lieu d'une seule réponse pour toute l'image).</p>
<p><b>Ce qu'est une « tête ».</b> Un réseau se compose souvent d'un gros <span data-g="encodeur">encodeur</span> qui décrit l'image, et d'une petite « tête » posée dessus pour une tâche précise.</p>
<p><b>Le problème qu'elle résout.</b> DINOv3 découpe l'image en carrés de 16 × 16 pixels (<span data-g="patch">patchs</span>) et donne un vecteur par carré. C'est trop grossier pour se localiser à 0,39 m près. La tête DPT prend les sorties de 4 couches de l'encodeur (les hautes décrivent le sens général, les basses les détails), les ré-agrandit et les fusionne étape par étape, du grossier vers le fin.</p>
<p><b>Dans WARG.</b> Elle produit des cartes de descripteurs aux <span data-g="pas">pas</span> 1, 2, 4 et 8 : chaque case porte 8 nombres qui décrivent le sol à cet endroit, plus un poids de fiabilité. Elle compte 64 canaux et fait partie des 1,56 M de paramètres « hors DINOv3 ». Chez les élèves, c'est là qu'est l'essentiel du calcul.</p>`, v: ["dinov3", "vit", "pas", "warg"]},
    dinov3: {t: "DINOv3", m: ["DINOv3-L", "DINOv3", "DINOv2", "DINO"], c: "self-DIstillation with NO labels, version 3 : grand réseau de vision de Meta (2025), entraîné sans étiquettes sur 1,7 milliard d'images. C'est « l'œil » de WARG : 303 M de paramètres, gelé.",
      l: `<p><b>Le sigle.</b> <i>self-DIstillation with NO labels</i> : « auto-distillation sans étiquettes ». v3 = troisième version.</p>
<p><b>Ce que c'est.</b> Un <span data-g="vit">ViT</span> (transformer pour images) publié par Meta en 2025. DINO vient de <i>self-DIstillation with NO labels</i> : il a appris <b>sans étiquettes</b>. On lui montre deux versions déformées de la même image, et il doit produire des descripteurs semblables. Il en sort un « œil » généraliste qui décrit, pour chaque carré de 16 pixels, ce qu'on y voit (texture, forme, relief).</p>
<p><b>Dans WARG.</b> Version ViT-L (« large ») : 303 154 176 paramètres, soit 99,5 % du modèle. Il est <span data-g="geler">gelé</span> : WARG ne le modifie pas. On lit ses tokens à 4 couches internes, qui sont passées à la <span data-g="dpt">tête DPT</span>.</p>
<p><b>Pourquoi le remplacer.</b> Il pèse 1,2 Go en <span data-g="fp32">FP32</span> et son attention coûte le carré du nombre de patchs : impossible sur un <span data-g="mcu">microcontrôleur</span>. D'où les élèves <span data-g="mcuwarg">MCU-WARG</span>.</p>
<p>DINOv2 est la version précédente (2023).</p>`, v: ["vit", "transformer", "jepa", "geler"]},
    transformer: {t: "Transformer", m: ["transformers", "transformer", "Transformer"], c: "Type de réseau où chaque élément (token) regarde tous les autres grâce à « l'attention ». Très puissant, mais le coût croît avec le carré du nombre d'éléments.",
      l: `<p>Inventé en 2017 pour la traduction. Il traite une suite d'éléments, les <span data-g="token">tokens</span>. Pour une image, chaque carré de 16 × 16 pixels (<span data-g="patch">patch</span>) devient un token : un vecteur d'environ 1 000 nombres. Une image de 1 024 px donne 64 × 64 = 4 096 tokens.</p>
<p>À chaque couche, l'<b>attention</b> laisse chaque token consulter tous les autres et leur emprunter de l'information selon leur pertinence. Un patch de cratère peut ainsi « voir » une ombre à l'autre bout de l'image.</p>
<p><b>Coût.</b> Chaque token se compare à tous les autres : 2 fois plus de pixels de côté → 4 fois plus de tokens → 16 fois plus d'attention. Un <span data-g="cnn">CNN</span>, lui, coûte seulement 4 fois plus.</p>`, v: ["vit", "token", "cnn"]},
    vit: {t: "ViT", m: ["ViT-L", "ViT-H", "ViT-g", "ViT-S", "ViT-B", "ViT"], c: "Vision Transformer : un transformer qui lit une image découpée en carrés de pixels. Tailles S, B, L (~300 M), H, g.",
      l: `<p><b>Le sigle.</b> <i>Vision Transformer</i> (2020) : un transformer pour les images. L'image est découpée en <span data-g="patch">patchs</span> (ici 16 × 16 pixels), chacun devient un <span data-g="token">token</span>, et un <span data-g="transformer">transformer</span> les traite. Les lettres donnent la taille : S (petit), B (base), L (<i>large</i>, ~300 M de paramètres, celui de WARG), H (<i>huge</i>), g (<i>giant</i>).</p>`, v: ["transformer", "dinov3"]},
    cnn: {t: "CNN (réseau convolutif)", m: ["CNN", "convolutif", "convolutifs", "convolution"], c: "Convolutional Neural Network (réseau de neurones convolutif) : réseau qui fait glisser de petits filtres (3 × 3 pixels) sur l'image. Coût proportionnel au nombre de pixels : économe, adapté aux petites puces.",
      l: `<p><b>Le sigle.</b> <i>Convolutional Neural Network</i> : « réseau de neurones convolutif ». Chaque filtre réagit à un motif local (bord, tache, texture) ; les couches suivantes combinent ces motifs en motifs plus grands. Le coût croît <b>linéairement</b> avec le nombre de pixels, alors que l'attention d'un <span data-g="vit">ViT</span> croît avec son carré. C'est aussi beaucoup plus simple à faire tourner sur un <span data-g="mcu">microcontrôleur</span>. Nos élèves utilisent un CNN de type <span data-g="mobilenetv2">MobileNetV2</span> (couches Conv + <span data-g="bn">BatchNorm</span> + <span data-g="relu">ReLU</span>).</p>`, v: ["mobilenetv2", "bn", "transformer"]},
    mobilenetv2: {t: "MobileNetV2", m: ["MobileNetV2"], c: "Famille de réseaux convolutifs conçue en 2018 pour les téléphones : très peu de calcul par pixel. Modèle de nos élèves.",
      l: `<p>Réseau convolutif de Google (2018). Son bloc de base (« bloc inversé », <code>BlocInverse</code> dans notre code) élargit d'abord les canaux, applique un filtre sur chaque canal séparément (très peu coûteux), puis les resserre. Résultat : peu de multiplications par pixel.</p>`, v: ["cnn", "mcuwarg"]},
    bn: {t: "BatchNorm (BN)", m: ["BatchNorm", "BN"], c: "Batch Normalization (normalisation par lot) : couche qui recentre les valeurs avec des moyennes mesurées pendant l'entraînement. Fragile : une image 2 fois plus sombre fait tomber nos élèves à 0 %.",
      l: `<p><b>Le sigle.</b> <i>Batch Normalization</i> : « normalisation par lot ». Dans un réseau, les valeurs intermédiaires peuvent dériver vers de très grands ou très petits nombres. La BatchNorm les recentre (moyenne 0, écart 1) avec une moyenne et un écart <b>mesurés sur les images d'entraînement</b>, puis figés pour l'usage.</p>
<p><b>Le défaut trouvé ici.</b> Si l'image de test est 2 fois plus sombre que celles de l'entraînement, ces moyennes ne correspondent plus : tout le réseau est décalé et la réussite tombe à 0 %. Remèdes essayés : « BN figée » (<code>--figer-bn</code> : statistiques calculées une fois sur 256 paires puis bloquées pendant l'<span data-g="affinage">affinage</span>) et <span data-g="augmentation">augmentation</span> de lumière (<code>--eclairage</code>).</p>
<p>Le professeur n'a pas ce problème : son encodeur utilise <span data-g="layernorm">LayerNorm</span>.</p>`, v: ["layernorm", "augmentation"]},
    layernorm: {t: "LayerNorm", m: ["LayerNorm"], c: "Normalisation calculée sur chaque image pour elle-même. Insensible à la luminosité globale, contrairement à BatchNorm.",
      l: `<p><i>Layer Normalization.</i> Elle recentre les valeurs avec la moyenne et l'écart de l'image en cours, pas avec des statistiques d'entraînement. Une image plus sombre est donc recentrée comme les autres. Utilisée dans les transformers, donc dans DINOv3.</p>`, v: ["bn"]},
    relu: {t: "ReLU", m: ["ReLU6", "ReLU"], c: "Rectified Linear Unit : fonction qui remplace les nombres négatifs par 0. C'est ce qui permet au réseau de faire autre chose que des calculs linéaires.",
      l: `<p><b>Le sigle.</b> <i>Rectified Linear Unit</i> : « unité linéaire rectifiée ». −3 devient 0, 2 reste 2. ReLU6 : même chose, mais plafonné à 6 (utile pour la quantification).</p>`},
    noeud: {t: "Nœud", mot: 1, m: ["nœuds", "nœud"], c: "Point choisi par WARG dans l'image du rover (64 par échelle, 256 en tout), avec 8 nombres qui le décrivent et un poids de fiabilité.",
      l: `<p>Le générateur de nœuds regarde les cartes de la <span data-g="dpt">tête DPT</span> et garde, à chaque échelle, les 64 points jugés les plus utiles. Pour éviter 10 points collés sur la même pierre, il ne garde que les maxima locaux (<span data-g="nms">NMS</span>). Ensemble, ils forment un « graphe », d'où « alignement de graphe » dans le titre de l'article.</p>
<p>Chaque nœud est ensuite projeté sur la carte satellite grâce à la <span data-g="profondeur">profondeur</span> et à l'orientation de la caméra, pour chaque position candidate (<span data-g="matching">matching</span>).</p>`, v: ["matching", "nms"]},
    matching: {t: "Matching (appariement)", mot: 1, m: ["matching"], c: "L'étape finale de WARG : essayer 65 536 positions candidates, noter chacune par la ressemblance entre nœuds et carte, garder la meilleure.",
      l: `<p>WARG ne calcule pas la position par une formule. Pour chaque position candidate de la <span data-g="grille">grille</span> :</p><ol><li>il place les 256 <span data-g="noeud">nœuds</span> sur la carte satellite (grâce à la profondeur et au cap) ;</li><li>il compare le descripteur de chaque nœud à celui de la carte à cet endroit (<span data-g="cosinus">similarité cosinus</span>) ;</li><li>il pondère par la fiabilité et additionne.</li></ol><p>Le meilleur score gagne (<code>argmax</code>, <code>warg.py:180-206</code>). Presque aucun paramètre, mais c'est le calcul le plus long sur <span data-g="cpu">CPU</span> (~10,5 s sur ~11 s par paire). D'où le « matching grossier puis fin » : 1 position sur 4 d'abord, puis affinage autour des 8 meilleures, soit 12 fois moins de positions.</p>`, v: ["grille", "noeud", "cosinus"]},
    grille: {t: "Grille de recherche", mot: 1, m: ["grille"], c: "L'ensemble des positions candidates testées sur le terrain : 256 × 256 sur un carré de 100 m au test, soit une tous les 0,39 m. Rien à voir avec les pixels.",
      l: `<p>Au test (Moon_7, Moon_8), la grille est centrée sur l'estimation initiale, fausse d'au plus 50 m : 100 m de côté, 65 536 candidats, espacés de 100 / 255 ≈ 0,39 m. La précision ne peut pas être meilleure que cet espacement. À l'entraînement, elle sert seulement à calculer la perte : 4 grilles de 32 × 32 centrées sur la vraie position, plus la vraie position elle-même.</p>`, v: ["matching"]},
    pas: {t: "Pas (stride)", m: ["stride", "strides"], c: "Nombre de pixels couverts par une case d'une carte, dans chaque direction. Pas 8 = une case pour 8 × 8 pixels.",
      l: `<p>WARG fabrique une carte à chacun des pas 1, 2, 4 et 8 (<code>self.strides</code>, <code>warg.py:33</code>). Au pas 1, la carte a la taille de l'image (1 024 × 1 024 cases).</p>`},
    cosinus: {t: "Similarité cosinus", m: ["similarité cosinus", "cosinus", "cosine_similarity"], c: "Mesure de ressemblance entre deux vecteurs : 1 = même direction, 0 = sans rapport, −1 = opposés.",
      l: `<p>On compare la direction de deux listes de nombres, sans tenir compte de leur longueur. WARG l'utilise pour comparer le descripteur d'un nœud du rover à celui de la carte satellite.</p>`},
    nms: {t: "NMS", m: ["NMS"], c: "Non-Maximum Suppression : on garde un point seulement s'il est le meilleur de son voisinage, pour éviter les doublons.",
      l: `<p><b>Le sigle.</b> <i>Non-Maximum Suppression</i> : « suppression des non-maxima ». Sur une colline, on ne garde que le sommet, pas les points de la pente.</p>
<p>Utilisée par le générateur de <span data-g="noeud">nœuds</span>, et par le matching grossier → fin (maxima locaux à ± 2 cases).</p>`},
    encodeur: {t: "Encodeur", mot: 1, m: ["encodeurs", "encodeur"], c: "La partie du réseau qui « décrit » l'image en vecteurs. Dans WARG c'est DINOv3 (303 M) ; chez nos élèves, un petit CNN.",
      l: `<p>L'encodeur transforme les pixels en descripteurs (un vecteur par zone de l'image). Les <span data-g="dpt">têtes</span> posées dessus s'en servent pour une tâche précise. Dans WARG, il représente 99,5 % des paramètres : c'est la pièce qui valait la peine d'être remplacée en premier.</p>`, v: ["dinov3", "cnn"]},
    token: {t: "Token", mot: 1, m: ["tokens", "token"], c: "Élément traité par un transformer. Pour une image : un vecteur qui décrit un carré de 16 × 16 pixels. (Dans « relais à 150 K », ce sont des morceaux de texte lus par l'agent.)",
      l: `<p>Une image de 1 024 px donne 64 × 64 = 4 096 tokens dans DINOv3 (pas 16).</p>`, v: ["transformer", "patch"]},
    patch: {t: "Patch", mot: 1, m: ["patchs", "patches", "patch"], c: "Petit carré de l'image (16 × 16 pixels pour DINOv3) qui devient un token.",
      l: `<p>Le <span data-g="vit">ViT</span> découpe l'image en patchs réguliers ; chacun est transformé en vecteur (<span data-g="token">token</span>).</p>`},
    professeur: {t: "Professeur", mot: 1, m: ["professeur", "professeurs"], c: "Le grand modèle qu'on imite : WARG 305 M, réentraîné localement. Toujours en première ligne des comparaisons.",
      l: `<p>En <span data-g="distillation">distillation</span>, le professeur est le modèle déjà bon et lourd ; l'<span data-g="eleve">élève</span> apprend à l'imiter. Ici, WARG 305 M. Sur Moon_8 : 0,28 / 0,74 / 0,75 m (médiane / moyenne / P95), 99,1 % sous 3 m, 97,3 % sous 1 m.</p>`, v: ["distillation", "eleve"]},
    eleve: {t: "Élève", mot: 1, m: ["élèves", "élève"], c: "Petit modèle entraîné à imiter le professeur. Ici les MCU-WARG (3,37 M, 1 M, 758 k…).",
      l: `<p>Voir <span data-g="distillation">distillation</span> et <span data-g="mcuwarg">MCU-WARG</span>.</p>`, v: ["distillation", "mcuwarg"]},
    distillation: {t: "Distillation", mot: 1, m: ["distillation", "distillé", "distillés"], c: "Entraîner un petit réseau (l'élève) à imiter un grand (le professeur), au lieu de l'entraîner seul de zéro. Comme un apprenti qui copie les brouillons de son maître, puis passe un examen.",
      l: `<p><b>L'idée.</b> Un grand peintre a un apprenti. L'apprenti regarde les brouillons du maître, étape par étape, et essaie de faire les mêmes. Puis il passe un examen : peindre seul. Ici, le maître est WARG 305 M ; l'apprenti est un petit <span data-g="cnn">CNN</span>.</p>
<p><img src="../assets/distillation-debutant.svg" alt="Schéma : même image, 4 cartes du professeur et 4 cartes de l'élève comparées par 1 − cosinus ; examen final NLL." style="width:100%;height:auto"></p>
<p><b>Version détaillée, étape par étape :</b> <a href="explication.html#pertes-schema">chapitre 2f</a> (calcul de chaque perte et schéma interactif de toute l'architecture pour chaque étape).</p>
<p><b>1. Les brouillons.</b> On lit 4 <span data-g="cartes">cartes de l'encodeur</span> du professeur (blocs 5, 12, 18, 24 de DINOv3-L ; 64 × 64 carrés de 1 024 nombres). L'élève en sort 4 aussi, passées dans un <span data-g="adaptateur">adaptateur</span>. Pour chaque carré : 1 − <span data-g="cosinus">cosinus</span>. Rover et satellite : 8 comparaisons.</p>
<p><b>2. L'examen.</b> La <span data-g="nll">NLL</span> : la vraie position a-t-elle reçu une forte probabilité ?</p>
<p><b>3. La note.</b> Étape 1 (305 M → 3,37 M) : NLL + 4,0 × imitation. Étape 2 (3,37 M → 1 M, 758 k) : on ajoute + 1 × <span data-g="kl">KL</span> sur les scores, à la <span data-g="temperature">température</span> T = 2.</p>
<p><b>Arrêt du 3,37 M à l'époque 5 sur 10.</b> Règle : arrêt dès que médiane, moyenne et P95 de Moon_7 sont tous sous 1 m. À l'époque 5 : 0,254 / 0,502 / 0,658 m. Pourquoi la règle a été ajoutée : non retrouvée. Époques 6 à 10 : non testé, et ne sera pas testé. Détail : section « 2a » de la page Explication.</p>`, v: ["professeur", "eleve", "cartes", "nll", "kl", "fitnets", "affinage"]},
    affinage: {t: "Affinage", mot: 1, m: ["affinage", "affiné", "affinés"], c: "Reprendre un modèle déjà entraîné et continuer quelques époques avec un petit pas, souvent avec des augmentations.",
      l: `<p>Ici : <code>--poids-initiaux</code>, 4 <span data-g="epoque">époques</span>, <span data-g="lr">lr</span> 3e-5, avec <code>--figer-bn</code>, <code>--eclairage</code> (lumière aléatoire) et <code>--occultation</code> (« masque » : rectangle noir de 10 à 35 % de l'image).</p>`, v: ["augmentation", "bn"]},
    augmentation: {t: "Augmentation", mot: 1, m: ["augmentations", "augmentation"], c: "Modifier les images d'entraînement au hasard (plus sombres, rectangle noir…) pour que le réseau apprenne à ne pas s'y fier.",
      l: `<p>« + masque » = occultation par un rectangle noir aléatoire. « éclairage » = gain et gamma aléatoires sur l'image du rover.</p>`},
    epoque: {t: "Époque", mot: 1, m: ["époques", "époque"], c: "Un passage complet sur toutes les paires d'entraînement. « 6 époques » = chaque paire vue 6 fois.",
      l: `<p>Après chaque époque, on évalue sur Moon_7 (et Moon_8) et on sauvegarde les poids. Le « meilleur modèle » est celui de la meilleure époque sur Moon_7.</p>`},
    lr: {t: "Taux d’apprentissage (lr)", m: ["lr", "learning rate"], c: "learning rate (taux d'apprentissage) : la taille de chaque petit pas de correction des paramètres. 1e-5 = 0,00001.",
      l: `<p><b>Le sigle.</b> <i>learning rate</i> : « taux d'apprentissage ».</p>
<p>Trop grand, le réseau oscille ; trop petit, il n'apprend rien. <code>--lr-warg</code> : celui des têtes de WARG. Échauffement (<i>warmup</i>) : on commence petit puis on augmente.</p>`},
    lusnar: {t: "LuSNAR", m: ["LuSNAR"], c: "Sigle non développé dans les sources lues (article WARG). Jeu de données lunaire simulé : images de rover, profondeur, orientation, cartes vues de dessus. Scènes Moon_1 à Moon_9.",
      l: `<p><b>Le sigle.</b> Non développé dans les sources lues (article WARG, <code>2606.10602v1-WARG.pdf</code>). On l'utilise comme un nom propre.</p>
<p>Comme tout est simulé, on connaît exactement la vraie position, la vraie distance de chaque pixel et la vraie orientation. Découpage : entraînement Moon_1-6 et 9 (10 020 paires) ; validation <span data-g="moon">Moon_7</span> (1 625) ; test <span data-g="moon">Moon_8</span> (1 346).</p>`},
    moon: {t: "Moon_7, Moon_8", mot: 1, m: ["Moon_7", "Moon_8"], c: "Moon_7 : scène de validation (1 625 paires), sert à choisir la meilleure époque. Moon_8 : scène de test (1 346 paires), jamais vue, sert à annoncer le résultat.",
      l: `<p>Choisir sur Moon_8 puis annoncer son score sur Moon_8 serait de la triche involontaire : on choisit sur Moon_7, on annonce sur Moon_8.</p><p><b>Les 5 mesures</b> : médiane, moyenne, <span data-g="p95">P95</span>, % sous 3 m, % à 1 m ou moins.</p>`, v: ["p95"]},
    p95: {t: "P95", m: ["P95", "P90"], c: "Percentile 95 : 95 % des erreurs sont plus petites que cette valeur. Mesure du « presque pire cas ».",
      l: `<p><b>Le sigle.</b> <i>Percentile 95</i> (95e centile). On range les 1 346 erreurs de Moon_8 de la plus petite à la plus grande ; le P95 est la valeur au rang 95 %.</p>
<p>La médiane ignore les échecs rares, la moyenne y est très sensible (une erreur de 500 m sur 1 000 paires ajoute 0,5 m), le P95 dit où commencent les 5 % pires. P90 : même chose à 90 %.</p>`},
    fp32: {t: "FP32", m: ["FP32", "fp32"], c: "Floating Point 32 bits : nombre à virgule sur 32 bits (4 octets), le format standard. 305 M paramètres × 4 octets ≈ 1,22 Go.",
      l: `<p><b>Le sigle.</b> <i>Floating Point 32 bits</i> : « virgule flottante sur 32 bits ». C'est le format normal pour entraîner. Chaque nombre prend 4 octets.</p><p>Taille d'un modèle = nombre de paramètres × 4 octets. 305 M × 4 ≈ 1,22 Go.</p>`, v: ["int8", "fp16"]},
    fp16: {t: "fp16, autocast", m: ["fp16", "FP16", "autocast"], c: "Floating Point 16 bits : nombres à virgule sur 16 bits, pour calculer plus vite sur GPU. Autocast : PyTorch choisit 16 ou 32 bits selon l'opération.",
      l: `<p><b>Le sigle.</b> <i>Floating Point 16 bits</i> : virgule flottante sur 16 bits (2 octets). Deux fois moins de place que FP32, plus rapide sur carte graphique, un peu moins précis.</p><p><b>Autocast</b> : PyTorch passe seul en 16 bits pour les opérations qui le supportent bien, et garde 32 bits pour les autres.</p>`},
    int8: {t: "int8", m: ["int8", "Int8", "INT8"], c: "integer 8 bits : entier sur 8 bits (256 valeurs possibles). 4 fois plus petit que FP32 ; un peu d'erreur d'arrondi.",
      l: `<p><b>Le sigle.</b> <i>integer 8 bits</i> : « entier sur 8 bits ». Seulement 256 valeurs possibles, de −128 à 127.</p>
<p>« int8 simulé » : on arrondit puis on recalcule en FP32 (mesure la précision, pas la vitesse). « int8 réel » : exécution vraiment en entiers via <span data-g="onnx">ONNX</span>. Ici l'int8 après entraînement coûte 0,3 point seulement.</p>`, v: ["quantification", "ptq", "qat"]},
    quantification: {t: "Quantification", mot: 1, m: ["quantification", "quantifié", "quantifiés"], c: "Arrondir les nombres du réseau en entiers plus courts (8 ou 4 bits) pour réduire la taille et accélérer.",
      l: `<p>Deux façons : <span data-g="ptq">PTQ</span> (après entraînement) et <span data-g="qat">QAT</span> (en réentraînant). Notations <span data-g="w8a8">W8A8</span>, <span data-g="w8a8">W4A8</span> : bits des poids et des activations.</p>`, v: ["ptq", "qat", "int8"]},
    ptq: {t: "PTQ", m: ["PTQ"], c: "Post-Training Quantization : arrondir un réseau déjà entraîné, sans le réentraîner. Réglée ici sur 133 paires (calibration).",
      l: `<p><b>Le sigle.</b> <i>Post-Training Quantization</i> : « quantification après entraînement ». On prend le réseau fini et on arrondit ses nombres. Pour savoir comment arrondir, on fait passer quelques images et on regarde la plage des valeurs : c'est la calibration.</p>`, v: ["quantification", "qat"]},
    qat: {t: "QAT", m: ["QAT"], c: "Quantization-Aware Training : réentraîner en simulant l'arrondi pour que le réseau s'y habitue. Ici : aucun gain.",
      l: `<p><b>Le sigle.</b> <i>Quantization-Aware Training</i> : « entraînement qui connaît la quantification ». Pendant l'entraînement, on simule l'arrondi ; le réseau apprend à le supporter. Plus cher que la <span data-g="ptq">PTQ</span>.</p>`, v: ["quantification", "ptq"]},
    w8a8: {t: "W8A8, W4A8", m: ["W8A8", "W4A8", "W4A4"], c: "Weights 8 bits, Activations 8 bits : W = poids, A = activations (valeurs calculées en cours de route) ; le chiffre = nombre de bits. W4A8 : poids sur 4 bits, activations sur 8.",
      l: `<p><b>Le sigle.</b> <i>Weights 8 bits, Activations 8 bits</i>. Les poids sont les nombres appris, rangés dans le fichier. Les activations sont les nombres calculés pour une image, pendant le passage dans le réseau.</p>`},
    elagage: {t: "Élagage", mot: 1, m: ["élagage", "élagué", "élagués"], c: "Mettre à zéro les poids jugés inutiles. Non structuré (zéros éparpillés) : ni le fichier ni le calcul ne rétrécissent sans matériel spécial.",
      l: `<p>Essayé ici : amplitude globale 50 % (+ 4 époques) et <span data-g="wanda">Wanda</span>. Comme les zéros sont éparpillés, le fichier dense garde la même taille et le même temps de calcul : sujet clos.</p>`, v: ["wanda"]},
    wanda: {t: "Wanda", m: ["Wanda"], c: "Méthode d'élagage (Sun et al., ICLR 2024) qui juge un poids par sa valeur multipliée par la taille des activations qu'il reçoit.",
      l: `<p>Nom tiré de « Pruning by Weights and activations ». Ici, pire que l'élagage par amplitude.</p>`},
    onnx: {t: "ONNX", m: ["ONNX"], c: "Open Neural Network Exchange : format de fichier standard pour exécuter un réseau ailleurs que dans PyTorch (CPU, int8 réel…).",
      l: `<p><b>Le sigle.</b> <i>Open Neural Network Exchange</i> : « échange ouvert de réseaux de neurones ». On exporte le réseau PyTorch dans ce format, puis un autre moteur l'exécute, par exemple en int8 réel sur CPU.</p>`},
    gmac: {t: "GMAC", m: ["GMAC", "MAC"], c: "Giga Multiply-ACcumulate : un milliard d'opérations « multiplier puis additionner ». Mesure du calcul pour une image.",
      l: `<p><b>Le sigle.</b> <i>Giga Multiply-ACcumulate</i> : G = milliard ; MAC = « multiplier puis additionner » (a × b + c). C'est l'opération de base d'un réseau. Compter les MAC d'une image donne le calcul, quelle que soit la machine.</p>`},
    mcu: {t: "MCU (microcontrôleur)", m: ["microcontrôleurs", "microcontrôleur", "MCU"], c: "MicroController Unit (microcontrôleur) : puce minuscule et bon marché (processeur + quelques centaines de Ko de mémoire). La cible la plus petite du devoir.",
      l: `<p><b>Le sigle.</b> <i>MicroController Unit</i> : « unité microcontrôleur ». On en trouve dans une machine à laver ou une télécommande.</p>
<p>Exemples visés : <span data-g="stm32">STM32F746</span> (320 Ko de mémoire vive) et STM32H7 (2 Mo de flash, 1,18 Mo de mémoire vive). Souvent, ce n'est pas le nombre de paramètres qui bloque, mais le <b>pic d'activation</b> : la plus grande mémoire de travail nécessaire à un instant.</p>`, v: ["stm32"]},
    stm32: {t: "STM32H7, F746", m: ["STM32H7", "STM32F746", "F746"], c: "Microcontrôleurs de STMicroelectronics. F746 : 320 Ko de mémoire vive. STM32H7 (H7B3) : 2 Mo de flash, 1,18 Mo de mémoire vive.",
      l: `<p>Noms de produits de STMicroelectronics, pas des sigles à développer. La mémoire vive (320 Ko pour le F746) est la limite qui compte : le plus gros calcul intermédiaire du réseau doit y tenir.</p>`},
    gpu: {t: "GPU", m: ["GPU"], c: "Graphics Processing Unit (carte graphique) : fait des milliers de calculs en parallèle, des dizaines de fois plus vite qu'un CPU pour les réseaux de neurones.",
      l: `<p><b>Le sigle.</b> <i>Graphics Processing Unit</i> : « processeur graphique ». Conçu pour les jeux vidéo, il fait le même petit calcul sur des milliers de nombres à la fois. C'est exactement ce dont un réseau de neurones a besoin.</p>`, v: ["cpu", "vram", "l40s"]},
    cpu: {t: "CPU", m: ["CPU"], c: "Central Processing Unit : le processeur principal de l'ordinateur ; polyvalent, peu de calculs en parallèle.",
      l: `<p><b>Le sigle.</b> <i>Central Processing Unit</i> : « unité centrale de traitement ». Quelques cœurs très polyvalents. Les latences « CPU » de ce projet montrent la vitesse sans carte graphique.</p>`},
    vram: {t: "VRAM", m: ["VRAM"], c: "Video Random Access Memory : la mémoire vive de la carte graphique.",
      l: `<p><b>Le sigle.</b> <i>Video Random Access Memory</i> : « mémoire vive vidéo ». Le modèle, les images et les calculs intermédiaires doivent y tenir, sinon le calcul s'arrête (« out of memory »).</p>`},
    rss: {t: "RSS", m: ["RSS"], c: "Resident Set Size : la mémoire vive réellement occupée par un programme.",
      l: `<p><b>Le sigle.</b> <i>Resident Set Size</i> : « taille de l'ensemble résident ». C'est la mémoire vive qu'un programme occupe vraiment à un instant donné.</p>`},
    l40s: {t: "L40S, H200", m: ["L40S", "H200"], c: "Cartes graphiques NVIDIA du supercalculateur Engaging. L40S : 46 Go utilisables. H200 : modèle plus récent et plus puissant.",
      l: `<p>Noms de produits NVIDIA, pas des sigles à développer. Les gros entraînements de ce projet tournent sur ces cartes, sur <span data-g="engaging">Engaging</span>.</p>`, v: ["engaging"]},
    engaging: {t: "Engaging", m: ["Engaging"], c: "Le supercalculateur du MIT (ORCD). Sert aux gros entraînements ; on y soumet des « jobs » via Slurm.",
      l: `<p>Connexion en <span data-g="ssh">SSH</span>. Limites convenues : 2 GPU à la fois, 6 h par job. Les résultats sont écrits sous <code>~/tinymoon-sauvegardes</code> puis rapatriés.</p>`, v: ["slurm", "l40s"]},
    slurm: {t: "Slurm", m: ["Slurm"], c: "Le gestionnaire de file d'attente d'Engaging : on lui soumet un calcul (job), il le lance quand un GPU est libre.",
      l: `<p>Chaque job a un numéro. États : PENDING (en attente), RUNNING (en cours), COMPLETED (fini), FAILED (échoué). File préemptible : le job peut être interrompu si un calcul prioritaire arrive ; d'où <code>reprise.pth</code>.</p>`},
    ssh: {t: "SSH", m: ["SSH"], c: "Secure Shell : connexion chiffrée à une machine distante, en ligne de commande.",
      l: `<p><b>Le sigle.</b> <i>Secure Shell</i> : « coquille sécurisée ». Sert ici à se connecter à Engaging pour lancer des calculs et rapatrier les résultats.</p>`},
    tdd: {t: "TDD", m: ["TDD"], c: "Test-Driven Development : écrire d'abord un test qui échoue, puis le code minimal qui le fait passer.",
      l: `<p><b>Le sigle.</b> <i>Test-Driven Development</i> : « développement guidé par les tests ». Trois temps : écrire un test qui échoue ; écrire le minimum de code pour qu'il passe ; nettoyer.</p>`},
    ema: {t: "EMA", m: ["EMA"], c: "Exponential Moving Average : moyenne mobile exponentielle des poids pendant l'entraînement ; souvent plus stable que les poids du dernier instant.",
      l: `<p><b>Le sigle.</b> <i>Exponential Moving Average</i> : « moyenne mobile exponentielle ». On garde une copie lissée des poids : à chaque pas, la copie garde presque tout de l'ancienne copie et prend un tout petit peu des poids actuels. Les secousses de l'entraînement s'effacent.</p>`},
    cka: {t: "CKA", m: ["CKA"], c: "Centered Kernel Alignment : note de 0 à 1 de la ressemblance entre ce que « voient » deux réseaux (élève et professeur).",
      l: `<p><b>Le sigle.</b> <i>Centered Kernel Alignment</i> : « alignement de noyaux centrés ». On montre les mêmes images aux deux réseaux. Si les images qui se ressemblent pour l'un se ressemblent aussi pour l'autre, la note est proche de 1.</p>`},
    acp: {t: "ACP", m: ["ACP", "PCA"], c: "Analyse en Composantes Principales (anglais PCA) : résume des vecteurs en 3 nombres pour les afficher en couleurs (rouge, vert, bleu).",
      l: `<p><b>Le sigle.</b> <i>Analyse en Composantes Principales</i> (anglais : <i>Principal Component Analysis</i>, PCA). Chaque carré de l'image est décrit par des centaines de nombres. L'ACP trouve les 3 directions où ces nombres changent le plus. On les affiche en rouge, vert et bleu : deux zones de même couleur sont « vues » pareil par le réseau.</p>`},
    rmse: {t: "RMSE", m: ["RMSE"], c: "Root Mean Square Error : racine de la moyenne des erreurs au carré ; pénalise fortement les grosses erreurs.",
      l: `<p><b>Le sigle.</b> <i>Root Mean Square Error</i> : « racine de l'erreur quadratique moyenne ». On met chaque erreur au carré, on fait la moyenne, puis la racine. Au carré, une erreur de 10 m pèse 100 fois plus qu'une erreur de 1 m.</p>`},
    adamw: {t: "AdamW", m: ["AdamW"], c: "Adaptive Moment estimation with decoupled Weight decay : optimiseur, la règle qui corrige les paramètres à chaque étape, avec un pas adapté à chacun.",
      l: `<p><b>Le sigle.</b> <i>Adaptive Moment estimation with decoupled Weight decay</i>. Adam retient la direction moyenne des corrections récentes (le « moment ») et adapte la taille du pas pour chaque paramètre. Le W ajoute un léger rappel des poids vers zéro, appliqué à part.</p>`},
    tflop: {t: "TFLOP", m: ["TFLOP", "TFLOPS"], c: "Tera FLoating-point OPerations : mille milliards d'opérations à virgule.",
      l: `<p><b>Le sigle.</b> <i>Tera FLoating-point OPerations</i> : T = mille milliards ; FLOP = opération sur des nombres à virgule. TFLOPS (avec S) = par seconde : la vitesse d'une puce.</p>`},
    sha: {t: "SHA256", m: ["SHA256SUMS", "SHA256", "sha256"], c: "Secure Hash Algorithm 256 bits : empreinte numérique d'un fichier ; un seul octet changé change l'empreinte. Sert à vérifier qu'une copie est intacte.",
      l: `<p><b>Le sigle.</b> <i>Secure Hash Algorithm 256 bits</i> : « algorithme de hachage sécurisé ». Il résume n'importe quel fichier en 64 caractères. Ici, il prouve qu'un fichier de poids est bien celui d'un run donné.</p>`},
    nll: {t: "NLL (log-vraisemblance négative)", m: ["NLL", "nll"], c: "Negative Log-Likelihood (« moins le logarithme de la probabilité ») : la note de l'examen final de WARG. Elle est petite quand le modèle donne une forte probabilité à la vraie position.",
      l: `<p><b>Le sigle.</b> <i>Negative Log-Likelihood</i> : « log-vraisemblance négative ».</p>
<p><b>Comme un pari.</b> Le modèle répartit 100 jetons sur les positions possibles. Tous les jetons sur la bonne case : perte 0. Presque aucun jeton dessus : perte très grande.</p>
<p><b>Le calcul.</b> Les scores des positions candidates passent par un <span data-g="temperature">softmax</span>, qui les change en probabilités. Perte = −log(probabilité de la vraie position). La vraie position est le candidat 0 de la liste. Moyenne sur les images, puis somme sur les échelles (<code>warg.py:208-231</code>).</p>
<p><b>Exemples.</b> Probabilité 1 → perte 0. Probabilité 0,5 → 0,69. Probabilité 0,01 → 4,6.</p>`, v: ["temperature", "logit", "distillation"]},
    kl: {t: "KL (divergence de Kullback-Leibler)", m: ["Kullback-Leibler", "KL", "kl_div"], c: "Kullback-Leibler : mesure de l'écart entre deux répartitions de probabilités. Ici : à quel point les paris de l'élève diffèrent de ceux du professeur.",
      l: `<p><b>Le sigle.</b> <i>Kullback-Leibler</i> : les noms des deux mathématiciens qui l'ont définie.</p>
<p><b>Comme un pari.</b> Le professeur dit : « beaucoup ici, un peu là, presque rien ailleurs ». L'élève doit apprendre à dire la même chose, pas seulement à trouver la bonne case. La KL vaut 0 quand les deux répartitions sont identiques.</p>
<p><b>Ici.</b> Étape 2 seulement (3,37 M → 1 M et 758 k) : la perte reçoit + 1 × KL entre les scores du professeur et ceux de l'élève, à la <span data-g="temperature">température</span> T = 2 (<code>perte_scores</code>, <code>chercher_mcu_warg.py:482-489</code>).</p>`, v: ["temperature", "nll", "distillation"]},
    temperature: {t: "Softmax et température", mot: 1, m: ["température", "softmax", "log_softmax"], c: "Le softmax change des scores bruts en probabilités dont la somme fait 100 %. La température T les adoucit : plus T est grand, plus les probabilités se rapprochent.",
      l: `<p><b>Softmax.</b> Chaque score devient e<sup>score</sup>, puis on divise par la somme. Le plus grand score prend presque tout.</p>
<p><b>Température.</b> On divise d'abord les scores par T. Exemple du cours (Lec09) : scores (5, 1) → 0,982 / 0,017 à T = 1 ; 0,599 / 0,401 à T = 10. À T = 1, l'élève apprend seulement « c'est la première ». À T = 10, il apprend aussi « la seconde n'était pas absurde ». Ici, T = 2 pour la <span data-g="kl">KL</span> de l'étape 2.</p>
<p><b>log_softmax</b> : le logarithme du softmax, calculé d'un coup (plus précis). Il sert à la <span data-g="nll">NLL</span>.</p>`, v: ["logit", "kl", "nll"]},
    adaptateur: {t: "Adaptateur", mot: 1, m: ["adaptateurs", "adaptateur"], c: "Petite couche qui change la taille des vecteurs de l'élève (192 nombres pour le 3,37 M) en celle du professeur (1 024), pour pouvoir les comparer.",
      l: `<p>Une prise de courant française ne rentre pas dans une prise américaine : il faut un adaptateur. Ici, l'élève 3,37 M décrit chaque carré avec 192 nombres ; DINOv3-L avec 1 024. On ne peut pas comparer deux listes de tailles différentes.</p>
<p>L'adaptateur est une couche <code>Linear(192 → 1024)</code> suivie d'une <span data-g="layernorm">LayerNorm</span>, une par prise : 4 en tout (<code>chercher_mcu_warg.py:76</code>). C'est la même idée que le « régresseur » de <span data-g="fitnets">FitNets</span>.</p>`, v: ["cartes", "fitnets"]},
    cartes: {t: "Cartes de l'encodeur (couches intermédiaires)", mot: 1, m: ["cartes de l'encodeur", "couches intermédiaires", "couche intermédiaire"], c: "Ce que l'encodeur « a en tête » à mi-chemin : les sorties de 4 de ses blocs. Pour DINOv3-L : blocs 5, 12, 18 et 24, chacun une grille 64 × 64 de vecteurs de 1 024 nombres.",
      l: `<p><b>Comme des brouillons.</b> Un dessinateur fait un croquis, puis les formes, puis les détails. Voir ses brouillons apprend plus que voir seulement le dessin fini. Les cartes sont les brouillons du professeur.</p>
<p><b>Le détail.</b> DINOv3-L a 24 blocs. WARG lit les sorties des blocs 5, 12, 18 et 24 (<code>intermediate_layer_idx [4, 11, 17, 23]</code>, compté à partir de 0 : <code>warg-project/warg/models/DINOv3/dinov3_encoder.py:44-47</code>). Image de 1 024 px, carrés de 16 px : grille 64 × 64. Chaque case : un vecteur de 1 024 nombres. Pour l'image du rover et pour l'image satellite : 4 × 2 = 8 cartes à imiter.</p>
<p><b>Chez l'élève.</b> 4 « prises » (<code>taps</code>, au même pas 16) le long de ses blocs, chacune passée dans un <span data-g="adaptateur">adaptateur</span> pour avoir la même forme (<code>chercher_mcu_warg.py:57-101</code>).</p>`, v: ["adaptateur", "distillation", "dinov3"]},
    fitnets: {t: "FitNets", m: ["FitNets"], c: "Méthode de distillation (Romero et al., ICLR 2015) : l'élève imite une couche intermédiaire du professeur, pas seulement sa réponse finale.",
      l: `<p>Cours Lec09. L'élève, plus mince, reçoit des « indices » (<i>hints</i>) : il doit reproduire une couche intermédiaire du professeur. Une couche linéaire, le « régresseur », aligne les tailles. Notre imitation des <span data-g="cartes">cartes</span> suit la même idée, avec un <span data-g="adaptateur">adaptateur</span> et une comparaison par <span data-g="cosinus">cosinus</span>.</p>`, v: ["cartes", "adaptateur", "distillation"]},
    logit: {t: "Logit (score brut)", mot: 1, m: ["logits", "logit"], c: "Score brut sorti du réseau, avant d'être changé en probabilité. Il peut être négatif ou plus grand que 1.",
      l: `<p>Dans WARG, chaque position candidate reçoit un score brut : c'est son logit. Le <span data-g="temperature">softmax</span> change l'ensemble des logits en probabilités. Exemple du cours : logits (5, 1).</p>`, v: ["temperature", "argmax"]},
    argmax: {t: "argmax", m: ["argmax"], c: "« Argument du maximum » : la case qui a le plus grand score (pas la valeur du score).",
      l: `<p>Scores (2, 9, 4) : le maximum vaut 9 ; l'argmax est la 2e case. WARG prend l'argmax des scores sur la <span data-g="grille">grille</span> : c'est la position annoncée (<code>warg.py:180-206</code>).</p>`, v: ["matching", "logit"]},
    mcunet: {t: "MCUNet", m: ["MCUNet"], c: "Nom composé : MCU (microcontrôleur) + Net (réseau) ; aucune slide ne le développe. Méthode de Lin et al. (NeurIPS 2020) : TinyNAS choisit l'architecture sous contrainte mémoire, TinyEngine l'exécute. Cours Lec10.",
      l: `<p><b>Le sigle.</b> <i>Nom composé : MCU (microcontrôleur) + Net (réseau) ; aucune slide ne le développe.</i> Méthode de Lin et al. (NeurIPS 2020). C'est une co-conception : <span data-g="tinynas">TinyNAS</span> cherche le réseau, <span data-g="tinyengine">TinyEngine</span> l'exécute (cours Lec10, <code>Lec10-MCUNet.pdf</code> p. 31 et 32).</p>
<p><b>Chez nous.</b> Les élèves faits main reprennent sa brique (le bloc inversé de <span data-g="mobilenetv2">MobileNetV2</span>), sans TinyNAS ni TinyEngine. Depuis le 9 décembre, la moitié TinyNAS est faite à part : étape 1 calculée, runs courts finis, runs A et B en cours. TinyEngine : toujours non fait. Détail : <a href="/explication#reponses-mcunet">réponses du 9 décembre au soir</a>.</p>`, v: ["mcunetv2", "tinynas", "tinyengine"]},
    mcunetv2: {t: "MCUNetV2", m: ["MCUNetV2"], c: "Nom composé : MCUNet, version 2 (Lin et al., NeurIPS 2021) : inférence par patchs des premiers étages et redistribution du champ réceptif. Cours Lec10 p. 51 à 72.",
      l: `<p><b>Le sigle.</b> <i>Nom composé : MCUNet, version 2</i> (Lin et al., NeurIPS 2021). Les premiers étages d'un CNN, à haute résolution, occupent le plus de mémoire. MCUNetV2 les calcule morceau par morceau (patchs), avec un recouvrement appelé halo. Il déplace ensuite le champ réceptif vers les étages suivants pour limiter le calcul répété (<code>Lec10-MCUNet.pdf</code> p. 54 à 64).</p>
<p><b>Chez nous.</b> L'inférence par patchs est codée (<code>details_par_patches</code>, halo de 4 px) et vérifiée exacte, mais aucun modèle final ne l'utilise à 1024 px.</p>`, v: ["mcunet"]},
    tinynas: {t: "TinyNAS", m: ["TinyNAS"], c: "Tiny Neural Architecture Search : la recherche d'architecture de MCUNet, en deux étapes. On choisit d'abord la largeur et la résolution sous contrainte mémoire, puis on spécialise un super-réseau.",
      l: `<p><b>Le sigle.</b> <i>Tiny Neural Architecture Search</i> : « recherche d'architecture neuronale pour petites mémoires ». Étape 1 : pour chaque couple (multiplicateur de largeur W, résolution R), on garde l'espace dont les modèles qui tiennent en mémoire ont le plus de FLOPs (<code>Lec10-MCUNet.pdf</code> p. 39 à 47). Étape 2 : un super-réseau à poids partagés, dont on extrait le meilleur sous-réseau (p. 48).</p>
<p><b>Chez nous.</b> Les élèves faits main n'en viennent pas : trois candidats écrits à la main (m, l, xl), puis des versions étroites, elles aussi écrites à la main. Depuis le 9 décembre, TinyNAS est fait à part : étape 1 calculée (W = 0,4 pour l'encodeur), étape 2 en runs courts finis, runs longs A et B en cours (<a href="/explication#epoques-ofa">chapitre 2h</a>).</p>`, v: ["nas", "mcunet"]},
    tinyengine: {t: "TinyEngine", m: ["TinyEngine"], c: "Le moteur d'inférence en C de MCUNet pour microcontrôleur : il planifie la mémoire, calcule la convolution depthwise en place, etc. Cours Lec11.",
      l: `<p><b>Le nom.</b> Pas un sigle : <i>Tiny Engine</i>, « petit moteur ». C'est le moteur d'exécution de <span data-g="mcunet">MCUNet</span>, compilé pour le microcontrôleur (cours Lec10 p. 31, Lec11). Il réduit le pic de mémoire, par exemple en calculant la convolution depthwise en place.</p>
<p><b>Chez nous.</b> Non utilisé : aucun élève n'a tourné sur un microcontrôleur.</p>`, v: ["mcunet", "mcu"]},
    efficientnet: {t: "EfficientNet", m: ["EfficientNet"], c: "Famille de réseaux (ICML 2019) : un réseau de base, B0, trouvé par recherche d'architecture, puis grossi en B1 à B7 par une règle de mise à l'échelle conjointe (profondeur, largeur, résolution). Cours Lec07 p. 62. Pas appliqué ici.",
      l: `<p><b>Le nom.</b> Pas un sigle : <i>Efficient Net</i>, « réseau efficace ». Article « EfficientNet: Rethinking Model Scaling for Convolutional Neural Networks », ICML 2019.</p>
<p><b>Deux choses sous un même nom.</b> (a) Un réseau de base, B0, trouvé par une recherche d'architecture du type <span data-g="mnasnet">MnasNet</span>. (b) Une règle de <b>mise à l'échelle conjointe</b> (<i>compound scaling</i>) : on grossit ensemble la profondeur, la largeur et la résolution. On cherche par grille trois facteurs α, β et γ sous la contrainte α·β²·γ² ≈ 2 ; chaque pas φ double donc environ les FLOPs. φ = 1, 2… donne B1 à B7. Le cours donne la règle et la grille (<code>Lec07-Neural-Architecture-Search-I.pdf</code> p. 62) ; B0 et la suite B1 à B7 viennent de l'article.</p>
<p><b>Ce n'est ni MCUNet ni TinyNAS.</b> EfficientNet <b>grossit</b> un bon réseau pour gagner en précision. <span data-g="tinynas">TinyNAS</span> cherche le meilleur réseau qui <b>tient</b> dans la mémoire d'un microcontrôleur ; son étape 1 joue un rôle voisin (choisir largeur et résolution), mais sous contrainte.</p>
<p><b>Chez nous.</b> Pas appliqué. Le choix n° 10 du chapitre 2b cite la slide, mais ce qui a été fait est une grille à la main de trois candidats (m, l, xl), sans facteurs α, β, γ ni contrainte de FLOPs. Détail : <a href="/explication#reponses-mcunet">réponses du 9 décembre au soir</a>.</p>`, v: ["mnasnet", "tinynas", "mcunet"]},
    mnasnet: {t: "MnasNet", m: ["MnasNet"], c: "Recherche d'architecture pour téléphone de Tan et al. (CVPR 2019), qui tient compte de la latence mesurée sur l'appareil. EfficientNet-B0 vient d'une recherche de ce type. Le cours ne la cite que dans ses références (Lec07 p. 74).",
      l: `<p><b>Le nom.</b> Composé de « Mobile » et de « NAS » (recherche d'architecture) ; les slides ne le développent pas. Article : <i>MnasNet: Platform-Aware Neural Architecture Search for Mobile</i>, Tan et al., CVPR 2019 (référence 12 de <code>Lec07-Neural-Architecture-Search-I.pdf</code> p. 74).</p>
<p><b>L'idée.</b> Une <span data-g="nas">NAS</span> dont la note de chaque candidat combine la précision et la latence mesurée sur un vrai téléphone. Le réseau de base d'<span data-g="efficientnet">EfficientNet</span> (B0) a été trouvé par une recherche de ce type.</p>
<p><b>Chez nous.</b> Non utilisé.</p>`, v: ["efficientnet", "nas"]},
    ofa: {t: "Once-for-All (OFA)", m: ["Once-for-All", "OFA"], c: "Once-for-All, « une fois pour toutes » : méthode de Cai et al. (ICLR 2020). On entraîne une seule fois un super-réseau à poids partagés, puis on en extrait des sous-réseaux adaptés à chaque matériel, sans les réentraîner de zéro. Cours Lec08 p. 41.",
      l: `<p><b>Le sigle.</b> <i>Once-for-All</i> : « une fois pour toutes ». Méthode de Cai et al., ICLR 2020 (<code>Lec08-Neural-Architecture-Search-II.pdf</code> p. 41, « Train once, get many »).</p>
<p><b>Comment.</b> Le super-réseau contient tous les sous-réseaux possibles (noyau, expansion, nombre de blocs), qui partagent les mêmes poids. On l'entraîne en rétrécissant progressivement : d'abord le réseau complet, puis noyau élastique, nombre de blocs élastique, expansion élastique (p. 47 et suivantes). Ensuite, une recherche choisit le meilleur sous-réseau sous un budget.</p>
<p><b>Chez nous.</b> C'est la méthode de l'étape 2 de <span data-g="tinynas">TinyNAS</span> dans nos runs : runs courts finis, runs longs A et B en cours (60 époques de super-réseau, puis recherche, puis 20 d'affinage). Détail : <a href="/explication#epoques-ofa">chapitre 2h</a>.</p>`, v: ["tinynas", "nas"]},
    netaug: {t: "NetAug", m: ["NetAug"], c: "Network Augmentation (Cai et al., ICLR 2022) : pour entraîner un tout petit réseau, on l'insère dans des réseaux plus larges qui partagent ses poids et lui donnent une supervision en plus. À l'inférence, seul le petit réseau reste. Cours Lec09 p. 70 à 80.",
      l: `<p><b>Le sigle.</b> <i>Network Augmentation</i> : « augmentation du réseau ». Méthode de Cai et al., ICLR 2022 (<code>Lec09-Knowledge-Distillation.pdf</code> p. 70 à 80). Un tout petit réseau manque de capacité : l'augmentation des données (Mixup, AutoAugment…) le gêne au lieu de l'aider (p. 68 et 69). NetAug fait l'inverse : il augmente le <b>modèle</b> pendant l'entraînement, en plaçant le petit réseau dans des réseaux plus larges qui partagent ses poids.</p>
<p><b>Chez nous.</b> Non fait.</p>`, v: ["distillation"]},
    concu_main: {t: "Conçu à la main (« fait main »)", mot: 1, m: ["conçus à la main", "conçu à la main", "faits main", "fait main"], c: "Élève dont l'architecture (nombres de canaux, de blocs, d'expansion) a été choisie par nous, et non trouvée par TinyNAS. L'entraînement reste le même : la distillation.",
      l: `<p><b>Le sens.</b> « Fait main » et « conçu à la main » veulent dire la même chose : c'est nous qui avons écrit l'architecture de l'élève, dans la table <code>ARCHITECTURES</code> de <code>chercher_mcu_warg.py</code>. Le 1 M, le 3,37 M, le 758 k et le 500 k sont conçus à la main.</p>
<p><b>Par opposition.</b> Un élève <span data-g="tinynas">TinyNAS</span> a une architecture trouvée par une recherche automatique dans un espace de blocs MobileNetV2.</p>
<p><b>Ce qui ne change pas.</b> L'architecture et la perte sont deux choix indépendants : les deux sortes d'élèves sont entraînées par <span data-g="distillation">distillation</span>. Détails : <a href="/explication#reponses-tinynas-suite">réponses du 10 décembre</a>, chapitre 2b.</p>`, v: ["tinynas", "distillation", "eleve"]},
    nas: {t: "NAS", m: ["NAS"], c: "Neural Architecture Search : recherche automatique de l'architecture d'un réseau (nombre de couches, canaux, noyaux…) au lieu de la fixer à la main. Cours Lec07 et Lec08.",
      l: `<p><b>Le sigle.</b> <i>Neural Architecture Search</i> : « recherche d'architecture neuronale ». On définit un espace de choix (couches, canaux, noyaux, expansion, résolution) et une stratégie pour l'explorer (cours Lec07 et Lec08). Once-for-All entraîne un seul super-réseau dont on extrait des sous-réseaux. Il garde les canaux les plus importants quand il rétrécit (<code>Lec08-Neural-Architecture-Search-II.pdf</code> p. 66).</p>
<p><b>Chez nous.</b> Les élèves faits main n'ont pas de NAS : architectures écrites à la main, et petits élèves initialisés avec les <i>premiers</i> canaux du 3,37 M, sans tri par importance. Depuis le 9 décembre, une NAS est en cours : <span data-g="tinynas">TinyNAS</span> avec un super-réseau <span data-g="ofa">Once-for-All</span> (runs A et B).</p>`, v: ["tinynas"]},
    sram: {t: "SRAM", m: ["SRAM"], c: "Static Random-Access Memory : la mémoire vive rapide d'un microcontrôleur (quelques centaines de Ko). Il faut y faire tenir l'entrée et la sortie de la couche en cours.",
      l: `<p><b>Le sigle.</b> <i>Static Random-Access Memory</i> : « mémoire vive statique ». Sur un microcontrôleur, les poids restent en flash, et la SRAM doit contenir l'activation d'entrée et l'activation de sortie de la couche en cours. On dimensionne sur le pic (<code>Lec10-MCUNet.pdf</code> p. 22 et 23). Un STM32F746 en a 320 Ko.</p>`, v: ["mcu", "stm32"]},
  };

  // --- Index des motifs -> clé, regex unique (le plus long d'abord, frontières Unicode) ---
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
  // code/pre : annotés dans un second temps, après lierChemins (qui ignore les <code> ayant des enfants).
  const EXCLUS = 'script,style,code,pre,a,button,select,option,textarea,input,label,math,title,.gl-bulle,.gl,[contenteditable]';
  const EXCLUS_CODE = EXCLUS.replace('code,pre,', '');
  const SVG = 'http://www.w3.org/2000/svg';

  // --- Style ---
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

  // --- Bulle de survol ---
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
    const s = document.createElement('small'); s.textContent = 'Cliquer pour en savoir plus';
    bulle.append(t, c, s);
    placer(el);
  };
  let courant = null;  // élément survolé : un aperçu arrivé en retard ne s'affiche que s'il l'est encore
  const cacher = () => { bulle.hidden = true; courant = null; };

  // --- Panneau ---
  let panneau = null, retour = null;
  const ouvrir = (k) => {
    const e = G[k];
    if (!e) return;
    if (!panneau) {
      panneau = document.createElement('aside');
      panneau.className = 'gl-panneau';
      panneau.setAttribute('role', 'dialog');
      panneau.setAttribute('aria-label', 'Glossaire');
      document.body.appendChild(panneau);
    }
    if (!panneau.isConnected || panneau.hidden) retour = document.activeElement;
    const voir = (e.v || []).filter((x) => G[x] && x !== k)
      .map((x) => `<button type="button" data-ouvrir="${x}">${G[x].t}</button>`).join('');
    panneau.innerHTML = `<button type="button" class="gl-fermer" aria-label="Fermer">×</button><h2></h2><p class="gl-court"></p>${e.l || ''}`
      + (voir ? `<p class="gl-voir">Voir aussi : ${voir}</p>` : '')
      + `<p><small>Échap pour fermer.</small></p>`;
    panneau.querySelector('h2').textContent = e.t;
    panneau.querySelector('.gl-court').textContent = e.c;
    // Les renvois data-g du texte long deviennent des termes cliquables.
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

  // --- Annotation des termes dans le texte ---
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
        // Dans un SVG, un <span> HTML ne s'afficherait pas : <tspan> souligné par CSS.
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

  // Blocs de code (pre) et code en ligne hors liens : un mot courant est souligné une fois par bloc.
  function annoterCode(racine) {
    racine.querySelectorAll('pre, code:not(pre code)').forEach((el) => { if (!el.closest('a')) annoter(el, EXCLUS_CODE); });
  }

  // --- Chemins cités : liens s'ils existent ---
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
      } catch (_) { return; }  // page ouverte hors du serveur : pas de liens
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
    t.textContent = {dossier: '📁 Dossier', image: '🖼 Image', texte: '📄 Fichier texte', page: '📄 Page', pdf: '📄 PDF'}[genre] || 'Lien';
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
    const s = document.createElement('small'); s.textContent = genre === 'dossier' ? 'Cliquer pour ouvrir le dossier (nouvel onglet)' : 'Cliquer pour ouvrir (nouvel onglet)';
    bulle.append(s);
    placer(a);
  }

  // --- Événements (délégués) ---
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
