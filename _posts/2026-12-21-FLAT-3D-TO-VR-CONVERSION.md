---
layout: post
stylesheet: /universital-style.css
title: "How to convert an Unreal Engine game to VR: my first test"
description: "I took a top-down Unreal Engine game into VR on a Quest 3. Here’s how I set up teleportation and used frame times to track down a slowdown."
keywords: "convert Unreal Engine game to VR, Unreal Engine VR Template, VR teleportation, Unreal Engine VR performance profiling"
lang: en
ref: flat-3d-to-vr-conversion
topic: tech
permalink: /blog/tech/flat-3d-to-vr-conversion/
image: /img/blog/universital-card-en.jpg
---

Ever wondered what it would feel like to walk around inside a game you’ve only ever seen from above?

How long do you think it would take to get in there?

<div class="video-cta">
  <a class="video-preview" href="https://youtu.be/LMhHP8_Wwpk" aria-label="Watch the VR conversion on YouTube">
    <img src="/img/blog/universital-video.jpg" width="1280" height="720" alt="">
  </a>
</div>

For a first look around, it’s quicker than you might think. I tried it with Universital, a top-down game we built in Unreal Engine for the Scientific Game Jam.

I’ll show you how I got from that overhead view to teleporting around the level in VR, then how I tracked down a slowdown.

## How I added the VR Template to an existing Unreal project

We’d never planned on playing Universital in VR. For this test, I opened the project in Unreal Engine 5.7 with Nanite, Lumen and MegaLights enabled.

I used a Meta Quest 3, Virtual Desktop and a PC with an NVIDIA graphics card.

If you want to try this, make a copy of your project first. In the <i>Content Browser</i>, click <i>Add</i>, then <i>Add Feature or Content Pack</i> and choose the VR Template.

I used the template’s <code>VRPawn</code> to switch to first person. It already handles headset and controller tracking, and it comes with teleportation.

I enabled OpenXR and launched the game. With Virtual Desktop, I could even use the controllers to move my character.

So the controls worked. I still had that overhead view, though. And where had my menu gone?

<figure><a href="/img/blog/universital-top-down.png"><img src="/img/blog/universital-top-down.png" alt="Overhead view of the curved desk and rows of seats in Universital."></a><figcaption>The original camera shows the entire curve of the desk and the rows of seats.</figcaption></figure>

## Getting down to eye level and teleporting around the room

In Universital, a cinematic controlled the camera at the start. I disabled it and switched the player <code>Pawn</code> to my <code>VRPawn</code>. If you’re using a <code>GameMode</code>, check the one your level actually uses.

<figure class="pawn-setting"><a href="/img/blog/universital-pawn.jpg"><img src="/img/blog/universital-pawn.jpg" alt="Default Pawn Class in World Settings shows a VRPawn." loading="lazy"></a><figcaption>In <i>World Settings</i>, check which <code>VRPawn</code> is selected under <i>Default Pawn Class</i>.</figcaption></figure>

Now look at the same desk in VR. I’m behind it, facing the rows of seats.

<figure><a href="/img/blog/universital-vr.png"><img src="/img/blog/universital-vr.png" alt="The same desk at eye level, with the computer on the right."></a><figcaption>The computer you saw from above is now on my right.</figcaption></figure>

Now, where could I teleport? The VR Template checks the destination against Unreal’s navigation mesh.

I put a <code>Nav Mesh Bounds Volume</code> around the playable area. Then I added two <code>Nav Modifier Volumes</code> to keep the player out of places I didn’t want them to reach.

Press <code>P</code> in the editor viewport to see the navigation mesh in green. Check the floor under your feet and the spot you’re aiming for.

<figure><a href="/img/blog/universital-navigation.jpg"><img src="/img/blog/universital-navigation.jpg" alt="Green navigation mesh around the central counter and along the pink doors." loading="lazy"></a><figcaption>The green area shows where the navigation mesh covers the floor around the furniture.</figcaption></figure>

I also changed the parent class of my <code>VRPawn</code> so the existing game code would recognize me as the original character.

How could I tell it worked?

In Universital, the lights come on when you enter a room. I teleported into a dark room and the lights came on, just like in the original game.

<figure><a href="/img/blog/universital-teleport.gif"><img src="/img/blog/universital-teleport.gif" alt="A blue target appears on the floor and the room lights up as the player teleports in." loading="lazy"></a><figcaption>A blue target appears on the floor of a dark room. The lights come on as I teleport in.</figcaption></figure>

Standing up put me at the right height. And I could finally see the <i>Game Over</i> menu in the headset.

I could even interact with the menu. Look at the size of that <i>Retry</i> button! The menu still needed resizing.

<figure><a href="/img/blog/universital-menu.jpg"><img src="/img/blog/universital-menu.jpg" alt="A virtual hand points at Retry on the Game Over menu." loading="lazy"></a><figcaption>I can point at <i>Retry</i> with my virtual hand.</figcaption></figure>

## CPU or GPU? How I read frame times with <code>stat unit</code>

Even before I put on the headset, the game was running at around <code>60 FPS</code> on my PC. In VR, I had work to do on both the CPU and the GPU.

Open the Unreal console and type [<code>stat unit</code>](https://dev.epicgames.com/documentation/en-us/unreal-engine/introduction-to-performance-profiling-and-configuration-in-unreal-engine). Start with <code>Frame</code>, the time it takes to produce a frame. At <code>90 FPS</code>, you’ve got about <code>11.1 milliseconds</code> to do it.

Now compare the numbers. <code>Game</code> and <code>Draw</code> show the times for the game thread and the rendering thread, both on the CPU. <code>GPU Time</code> tells you how long the graphics card took.

<b>Don’t add them up.</b> The CPU and GPU can work on different frames at the same time.

If the GPU takes the longest, try dropping the render resolution and walking the same route again. Does GPU time go down? What happens to <code>Frame</code>?

<figure><a href="/img/blog/universital-stat-unit.png"><img src="/img/blog/universital-stat-unit.png" alt="Stat unit reports Frame at 28.71 ms, Game at 27.74 ms and GPU Time at 26.36 ms." loading="lazy"></a><figcaption>Unreal reports a frame time of <code>28.71 ms</code>, with <code>27.74 ms</code> on <code>Game</code> and <code>26.36 ms</code> on <code>GPU Time</code>.</figcaption></figure>

Look at how close those numbers are. Even if you cut GPU time in half, what happens to those <code>27.74 ms</code> on the game thread?

That’s why I kept digging into the CPU side.

{% include read-also.html ref="quick_vulkan_opengl_comparison" intro="For standalone Quest development, see how" text="Vulkan and OpenGL ES 3.1 performed in my test" %}

## How I tracked down the cost of visibility checks

I ran <code>stat scenerendering</code>. In the <code>InclusiveAvg</code> column, I saw <code>22.29 ms</code> next to <code>InitViews</code>. What was Unreal doing all that time?

I typed <code>stat initviews</code> to break it down. In this next sample, one line stood out straight away.

<figure><a href="/img/blog/universital-initviews.png"><img src="/img/blog/universital-initviews.png" alt="View Visibility averages 24.99 ms and peaks at 32.08 ms." loading="lazy"></a><figcaption>In this separate sample, <code>View Visibility</code> averages <code>24.99 ms</code> and peaks at <code>32.08 ms</code>.</figcaption></figure>

Think back to the desk in Universital. From above, you could see the whole curve. Once you’re behind it, part of the desk is outside your field of view. A wall can also hide objects directly ahead of you.

Working out which objects to draw was taking up a big chunk of CPU time in my level.

## VR optimization that felt like black magic: from culling to DLSS

I tested <i>Occlusion Culling</i> and <i>Round Robin Occlusion Queries</i>. I also enabled <i>Precompute Visibility</i> in <i>World Settings</i> and added a volume around the area I could explore.

<figure class="hlod-preview"><a href="/img/blog/universital-hlod.jpg"><img src="/img/blog/universital-hlod.jpg" alt="Blue wireframe boxes cover the tiered seats and rooms in Universital." loading="lazy"></a><figcaption>The blue boxes outline the precomputed visibility cells in the level.</figcaption></figure>

Unreal can work out some of that visibility information ahead of time for objects that stay put. Which ones actually stay put, though?

I filtered the <i>Outliner</i> for actors marked <code>Movable</code>. Does this object ever move during the game? Where I could, I switched it to <code>Static</code>.

### Grouping objects with HLODs

I used hierarchical levels of detail (HLODs) to reduce draw calls. I split the objects into several clusters. At a distance, a simpler mesh can stand in for the objects in each cluster.

Why use several clusters? If you group the entire level into one mesh, Unreal can’t cull individual parts of it anymore.

I configured the clusters in <i>Cluster Generation Settings</i>. If you change those settings, click <i>Regenerate Clusters</i> in the <i>HLOD</i> window.

<figure class="cluster-list"><a href="/img/blog/universital-hlod.jpg"><img src="/img/blog/universital-hlod.jpg" alt="The Clusters panel lists three actors under LODLevel 0 and one under LODLevel 1." loading="lazy"></a><figcaption>Under <i>LODLevel - 0</i>, you can see the three clusters at the first level of detail.</figcaption></figure>

Check the grouping before you click <i>Generate Proxy Meshes</i>.

### Lowering the render resolution with TSR

To reduce the load on the GPU, I set the render scale to <code>50%</code>. Unreal’s Temporal Super Resolution (TSR) reconstructed the image at the target resolution.

<figure class="tsr-setting"><a href="/img/blog/universital-tsr-settings.jpg"><img src="/img/blog/universital-tsr-settings.jpg" alt="In Default Settings, Anti-Aliasing Method is set to Temporal Super-Resolution (TSR)." loading="lazy"></a><figcaption>In <i>Project Settings</i>, go to <i>Engine → Rendering → Default Settings</i> to find this option.</figcaption></figure>

With SpaceWarp on, I reported <code>108 to 110 FPS</code>. Take a look at Unreal’s counter in the top right of the screenshot. What number do you see?

<figure><a href="/img/blog/universital-tsr.jpg"><img src="/img/blog/universital-tsr.jpg" alt="TSR test in Universital, with rendering stats on the left and Unreal’s frame counter in the top right." loading="lazy"></a><figcaption>With TSR, <code>RenderRes</code> reads <code>50%</code>, or <code>1,536 × 1,608</code> pixels.</figcaption></figure>

<code>54.96 FPS</code>. And right underneath, <code>18.19 ms</code> per frame.

SpaceWarp can insert extra frames between the ones the game renders. If you’re trying to find out how long Unreal takes to render a frame, keep an eye on those milliseconds.

### Testing DLSS

Next, I installed the NVIDIA DLSS plugin. In the Blueprint, follow the wire from <code>SetDLSS</code> to <code>Enable DLSS-SR</code>.

<figure><a href="/img/blog/universital-dlss-blueprint.png"><img src="/img/blog/universital-dlss-blueprint.png" alt="The SetDLSS Blueprint reads Optimal Screen Percentage for the selected mode." loading="lazy"></a><figcaption>My <code>SetDLSS</code> function checks the selected mode and reads the <code>Optimal Screen Percentage</code> for it.</figcaption></figure>

With DLSS, I reported <code>115 FPS</code>. What does the counter in the top right show this time?

<figure><a href="/img/blog/universital-dlss.jpg"><img src="/img/blog/universital-dlss.jpg" alt="DLSS test in Universital, with Unreal’s frame counter in the top right." loading="lazy"></a><figcaption>With DLSS, the render scale is still <code>50%</code>.</figcaption></figure>

I see <code>57.72 FPS</code> and, just below it, <code>17.32 ms</code> per frame.

A few more precious FPS on the counter!

## When is a first VR test good enough?

In Universital, I could teleport into a room and see the lights come on, just like in the original game. If you just want to explore your level at player scale, you can stop there.

Once I could explore the level, I moved on to profiling. If you want to play through the entire game in VR, you’ll also need to test each mechanic.

If you want to keep going, pick a route you can repeat in the headset. Write down your frame times and whether SpaceWarp is on. Change one setting and take the same route again.

Where would you teleport first in your game?

<div class="video-link"><a href="https://youtu.be/LMhHP8_Wwpk"><span aria-hidden="true">▶</span> Watch the VR conversion</a></div>
