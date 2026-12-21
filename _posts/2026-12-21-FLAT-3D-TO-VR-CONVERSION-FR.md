---
layout: post
stylesheet: /universital-style.css
title: "Convertir un jeu Unreal Engine en VR : mon premier test"
description: "Du VRPawn au profilage CPU et GPU, je détaille les étapes qui m’ont permis d’explorer en VR le niveau d’un jeu de Game Jam sous Unreal Engine."
keywords: "convertir un jeu Unreal Engine en VR, VRPawn Unreal Engine, téléportation VR Unreal, optimisation VR CPU GPU"
lang: fr
ref: flat-3d-to-vr-conversion
topic: tech
permalink: /journal/tech/flat-3d-to-vr-conversion/
image: /img/blog/universital-card-fr.jpg
---

Tu t'es déjà demandé ce que donnerait ton jeu en réalité virtuelle ?

Et surtout, combien de temps il te faudrait pour le convertir ? C’est plus rapide que tu ne l’imagines !

<div class="video-cta">
  <a class="video-preview" href="https://youtu.be/LMhHP8_Wwpk" aria-label="Voir la conversion en vidéo sur YouTube, de la vue de dessus à la VR">
    <img src="/img/blog/universital-video.jpg" width="1280" height="720" alt="">
  </a>
</div>

Pour te montrer comment faire, j'ai repris un ancien projet de Game Jam développé sous Unreal Engine, un jeu en 3D avec une caméra en vue de dessus.

Je vais te montrer comment j’ai adapté Universital pour pouvoir m’y déplacer en VR, puis comment j’ai analysé et optimisé ses performances.

## Comment j’ai ajouté le VR Template à mon projet Unreal

On a développé Universital pendant la Scientific Game Jam. À l’époque, on n’avait pas du tout prévu d’y jouer en VR.

Pour cet essai, j’ai repris le projet sous Unreal Engine 5.7, avec Nanite, Lumen et MegaLights activés. J’ai utilisé un Quest 3, Virtual Desktop et un PC équipé d’une carte graphique NVIDIA.

Si tu veux faire le test, commence par faire une copie de ton projet. Tu peux y ajouter le contenu du VR Template depuis le <i>Content Browser</i>, via <i>Add</i> puis <i>Add Feature or Content Pack</i>.

Pour passer à la première personne, j’ai utilisé le <code>VRPawn</code> du template. Il gère déjà le suivi du casque et des contrôleurs, ainsi que la téléportation.

J’ai activé OpenXR et lancé le jeu. Avec Virtual Desktop, je pouvais même contrôler mon personnage avec les manettes.

Par contre, je voyais toujours mon personnage d’en haut. Et le menu, lui, je ne le voyais plus du tout dans le casque !

<figure><a href="/img/blog/universital-top-down.png"><img src="/img/blog/universital-top-down.png" alt="Le bureau incurvé et les rangées de sièges d’Universital vus du dessus."></a><figcaption>Dans la version d’origine, on voit toute la courbe du bureau et les rangées de sièges.</figcaption></figure>

## Ce que j’ai dû adapter pour me déplacer en VR

Au début d’Universital, une cinématique pilotait la caméra. Je l’ai désactivée et j’ai remplacé le <code>Pawn</code> du jeu par le <code>VRPawn</code>. Si tu passes par un <code>GameMode</code>, vérifie la valeur de <i>Default Pawn Class</i> dans celui du niveau.

<figure class="pawn-setting"><a href="/img/blog/universital-pawn.jpg"><img src="/img/blog/universital-pawn.jpg" alt="Le champ Default Pawn Class affiche un VRPawn dans World Settings." loading="lazy"></a><figcaption>Dans <i>World Settings</i>, sélectionne ton <code>VRPawn</code> dans le champ <i>Default Pawn Class</i>.</figcaption></figure>

Regarde maintenant le bureau dans le casque. Je suis derrière, face aux gradins.

<figure><a href="/img/blog/universital-vr.png"><img src="/img/blog/universital-vr.png" alt="Le même bureau à hauteur des yeux, avec l’ordinateur à droite."></a><figcaption>L’ordinateur qu’on voyait d’en haut est maintenant à ma droite.</figcaption></figure>

Restait à savoir où je pouvais me téléporter. Le VR Template s’appuie sur la navigation d’Unreal pour valider la destination.

J’ai ajouté un <code>Nav Mesh Bounds Volume</code> autour de la zone à parcourir. Pour les endroits où je ne voulais pas qu’on se téléporte, j’ai placé deux <code>Nav Modifier Volumes</code>.

Si tu appuies sur <code>P</code> dans la vue de l’éditeur, tu peux afficher la zone navigable en vert. Vérifie notamment le sol à tes pieds et l’endroit que tu vises.

<figure><a href="/img/blog/universital-navigation.jpg"><img src="/img/blog/universital-navigation.jpg" alt="La zone navigable verte contourne le meuble central et longe les portes roses." loading="lazy"></a><figcaption>La zone verte est la zone de navigation autorisée dans Unreal (utilisée notamment par les IA).</figcaption></figure>

J’ai aussi changé la classe parente du <code>VRPawn</code> pour que le code existant le reconnaisse comme le personnage d’origine.

Et comment vérifier que ça fonctionnait ? Dans Universital, quand tu entres dans une pièce, la lumière s’allume. Je me téléportais dans la pièce et hop, elle s’allumait comme dans le jeu d’origine.

<figure><a href="/img/blog/universital-teleport.gif"><img src="/img/blog/universital-teleport.gif" alt="Une cible bleue apparaît au sol, puis la pièce s’éclaire à la téléportation." loading="lazy"></a><figcaption>Une cible bleue apparaît au sol dans une pièce sombre. Le joueur s’y téléporte et la pièce s’éclaire.</figcaption></figure>

Debout, je suis à la bonne hauteur. Et je vois enfin le menu « <i>Game Over</i> » dans le casque.

Je peux même interagir avec le menu. Regarde la taille du bouton « <i>Retry</i> » ! Il reste à redimensionner le menu.

<figure><a href="/img/blog/universital-menu.jpg"><img src="/img/blog/universital-menu.jpg" alt="La main virtuelle pointe le bouton Retry du menu Game Over." loading="lazy"></a><figcaption>La main virtuelle pointe vers « <i>Retry</i> ».</figcaption></figure>

## CPU ou GPU : comment lire les temps de frame avec <code>stat unit</code>

Avant même de passer en VR, le jeu tournait autour de <code>60 FPS</code> sur ma machine. En analysant les performances, j’ai identifié du travail à faire des deux côtés, CPU et GPU.

Pour commencer, ouvre la console d’Unreal et tape [<code>stat unit</code>](https://dev.epicgames.com/documentation/en-us/unreal-engine/introduction-to-performance-profiling-and-configuration-in-unreal-engine).

Regarde d’abord <code>Frame</code>, le temps que prend une image. Pour te donner un repère, à <code>90 images par seconde</code>, tu disposes d’environ <code>11,1 ms</code> par image.

Compare ensuite les temps affichés. <code>Game</code> correspond au travail du Game Thread, <code>Draw</code> à celui du Render Thread, tous les deux côté CPU. <code>GPU Time</code> indique le temps passé sur la carte graphique.

<b>On ne les additionne pas.</b> Le processeur et la carte graphique peuvent travailler en parallèle sur des images différentes.

Si le temps GPU domine, tu peux réduire temporairement la résolution de rendu et refaire le même trajet. Est-ce que le temps GPU baisse ? Et surtout, est-ce que <code>Frame</code> baisse aussi ?

<figure><a href="/img/blog/universital-stat-unit.png"><img src="/img/blog/universital-stat-unit.png" alt="Frame 28,71 ms, Game 27,74 ms et GPU Time 26,36 ms dans stat unit." loading="lazy"></a><figcaption><code>stat unit</code> affiche <code>Frame</code> à <code>28,71 ms</code>, <code>Game</code> à <code>27,74 ms</code> et <code>GPU Time</code> à <code>26,36 ms</code>.</figcaption></figure>

Regarde ma capture. Je passe <code>27,74 ms</code> côté jeu et <code>26,36 ms</code> côté GPU pour une image à <code>28,71 ms</code>. Même si je réduis le temps GPU, que vont devenir les <code>27,74 ms</code> côté jeu ?

C’est pour ça que je suis aussi allé voir ce que faisait le CPU.

{% include read-also.html ref="quick_vulkan_opengl_comparison" intro="Sur Quest autonome, j’ai aussi" text="comparé les performances de Vulkan et d’OpenGL ES 3.1" %}

## Comment j’ai isolé le coût de la visibilité dans Unreal

J’ai tapé <code>stat scenerendering</code>. Dans la colonne <code>InclusiveAvg</code>, je lis <code>22,29 ms</code> pour <code>InitViews</code>. Qu’est-ce qu’Unreal faisait pendant tout ce temps ?

Pour le savoir, j’ai lancé <code>stat initviews</code>. Sur ce nouveau relevé, la ligne <code>View Visibility</code> ressort tout de suite.

<figure><a href="/img/blog/universital-initviews.png"><img src="/img/blog/universital-initviews.png" alt="View Visibility atteint 24,99 ms en moyenne et 32,08 ms au maximum." loading="lazy"></a><figcaption>Sur un autre relevé, <code>View Visibility</code> atteint <code>24,99 ms</code> en moyenne et <code>32,08 ms</code> au maximum.</figcaption></figure>

Repense au bureau d’Universital. Vu d’en haut, tu en voyais toute la courbe. Une fois derrière, une partie du bureau sort de ton champ de vision. Un mur peut aussi te cacher des objets situés juste devant toi.

C’est ce tri qui me prenait du temps côté CPU.

## Quelles optimisations tester après le diagnostic ?

J’ai testé l’<i>Occlusion Culling</i> et les <i>Round Robin Occlusion Queries</i>. J’ai aussi activé la visibilité précalculée dans les <i>World Settings</i> et ajouté un volume pour couvrir la zone de déplacement.

<figure class="hlod-preview"><a href="/img/blog/universital-hlod.jpg"><img src="/img/blog/universital-hlod.jpg" alt="Des volumes bleus en fil de fer recouvrent les gradins et les salles d’Universital." loading="lazy"></a><figcaption>Les cubes bleus délimitent les cellules de visibilité précalculée dans le niveau.</figcaption></figure>

L’idée est de calculer à l’avance une partie des informations de visibilité pour les éléments fixes. Encore faut-il savoir lesquels sont fixes !

Dans l’<i>Outliner</i>, j’ai filtré les acteurs marqués <code>Movable</code>. Est-ce que cet objet va bouger pendant la partie ? Quand je pouvais le laisser fixe, je le passais en <code>Static</code>.

### Regrouper les objets avec les HLOD

Pour réduire le nombre de draw calls, j’ai réparti les objets en plusieurs groupes HLOD. À distance, un maillage simplifié peut remplacer les objets d’un groupe.

Pourquoi plusieurs groupes ? Si tu regroupes tout le niveau dans un seul maillage, Unreal ne peut plus en masquer les différentes parties séparément.

J’ai configuré les groupes dans les <i>Cluster Generation Settings</i>. Si tu changes les réglages, clique sur <i>Regenerate Clusters</i> dans la fenêtre <i>HLOD</i>.

<figure class="cluster-list"><a href="/img/blog/universital-hlod.jpg"><img src="/img/blog/universital-hlod.jpg" alt="Dans le panneau Clusters, trois acteurs figurent sous LODLevel 0 et un sous LODLevel 1." loading="lazy"></a><figcaption>Sous <i>LODLevel - 0</i>, on retrouve les trois groupes du premier niveau de détail.</figcaption></figure>

Vérifie le découpage avant de cliquer sur <i>Generate Proxy Meshes</i>.

### Réduire la résolution de rendu avec le TSR

Côté GPU, j’ai réglé l’échelle de rendu à <code>50 %</code>. Le TSR (Temporal Super Resolution) d’Unreal se charge de reconstruire l’image à la résolution cible.

<figure class="tsr-setting"><a href="/img/blog/universital-tsr-settings.jpg"><img src="/img/blog/universital-tsr-settings.jpg" alt="Dans Default Settings, Anti-Aliasing Method est réglé sur Temporal Super-Resolution (TSR)." loading="lazy"></a><figcaption>Tu trouveras ce réglage dans <i>Project Settings</i>, sous <i>Engine → Rendering → Default Settings</i>.</figcaption></figure>

Avec SpaceWarp, j’annonçais <code>108 à 110 FPS</code>. Regarde le compteur d’Unreal en haut à droite de la capture. Tu lis combien ?

<figure><a href="/img/blog/universital-tsr.jpg"><img src="/img/blog/universital-tsr.jpg" alt="Test du TSR dans Universital. Les statistiques de rendu sont à gauche et le compteur d’Unreal en haut à droite." loading="lazy"></a><figcaption>Avec le TSR, <code>RenderRes</code> indique <code>50 %</code>, soit <code>1 536 × 1 608</code> pixels.</figcaption></figure>

<code>54,96 FPS</code>. Et juste en dessous, <code>18,19 ms</code> par image.

SpaceWarp peut intercaler des images entre celles que le jeu calcule. Si tu veux savoir combien de temps prend une image dans Unreal, garde un œil sur les millisecondes.

### Tester le DLSS

J’ai ensuite installé le plugin NVIDIA DLSS. Dans le Blueprint, tu peux suivre le fil qui part de <code>SetDLSS</code> jusqu’à <code>Enable DLSS-SR</code>.

<figure><a href="/img/blog/universital-dlss-blueprint.png"><img src="/img/blog/universital-dlss-blueprint.png" alt="Le Blueprint SetDLSS relie le mode DLSS à la valeur Optimal Screen Percentage." loading="lazy"></a><figcaption>La fonction <code>SetDLSS</code> active DLSS-SR selon le mode choisi et lit <code>Optimal Screen Percentage</code>.</figcaption></figure>

Avec le DLSS, j’annonçais <code>115 FPS</code>. Et cette fois, qu’affiche le compteur en haut à droite ?

<figure><a href="/img/blog/universital-dlss.jpg"><img src="/img/blog/universital-dlss.jpg" alt="Test du DLSS dans Universital. Le compteur d’Unreal est en haut à droite." loading="lazy"></a><figcaption>Avec le DLSS, l’échelle de rendu reste à <code>50 %</code>.</figcaption></figure>

Je lis <code>57,72 FPS</code> et, juste en dessous, <code>17,32 ms</code> par image.

Encore quelques précieux FPS de gagnés au compteur !

## Jusqu’où faut-il aller pour un premier test en VR ?

Dans Universital, je pouvais me téléporter dans une pièce et voir la lumière s’allumer, comme dans le jeu d’origine. Si tu veux découvrir ton décor à l’échelle du joueur, tu peux déjà t’arrêter là.

Une fois que j’ai pu explorer le niveau, je suis passé au profilage. Si tu veux aussi rendre ton jeu jouable de bout en bout, il te reste à vérifier chaque mécanique en VR.

Si tu veux faire le test, choisis un trajet que tu peux refaire dans le casque. Note tes temps de frame et l’état de SpaceWarp, change un seul réglage et refais le trajet.

Dans ton jeu, quel endroit tu aimerais explorer en premier avec un casque ?

<div class="video-link"><a href="https://youtu.be/LMhHP8_Wwpk"><span aria-hidden="true">▶</span> Voir la conversion en vidéo</a></div>
