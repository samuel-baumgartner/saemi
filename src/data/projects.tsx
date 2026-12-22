"use client";

import React from 'react';
import Image from 'next/image';
import { Project } from '@/types';
import { projectSummaries } from '@/data/projectSummaries';
import {
  createSectionHeader,
  createFeatureList,
  createTechStack,
  createHighlightedSection,
  createProjectHeader,
} from '@/lib/modalContent';
import BallOnPlateViewer from '@/components/ball-on-plate/BallOnPlateViewer';
import BallOnPlatePlayground from '@/components/ball-on-plate/BallOnPlatePlayground';

// This file contains project data. For maintainability, project content is generated
// using utility functions. To add a new project, add it to the projects array below.

export const projects: Project[] = [
  {
    ...projectSummaries['provincia'],
    type: 'personal',
    tags: [{ label: 'Game Development' }, { label: 'Godot 4' }, { label: 'Simulation' }],
    metadata: { place: 'Colony building meets tactical combat', date: 'Early build, free to play' },
    carouselItems: [
      { type: 'image', src: '/provincia/colony-aqueduct.webp', caption: 'A Roman colony, with its aqueduct running through the town' },
      { type: 'image', src: '/provincia/colony-overview.webp', caption: 'The whole colony, from the river to the workshops' },
      { type: 'image', src: '/provincia/river-quarter.webp', caption: 'The church and timber-framed homes by the river' },
      { type: 'image', src: '/provincia/bath-house.webp', caption: 'The bath house among the tiled roofs' },
      { type: 'image', src: '/provincia/interface.webp', caption: 'The game interface: supplies, map, alerts, and construction' },
      { type: 'image', src: '/provincia/battle-line.webp', caption: 'Legionaries hold the line in front of the town' },
    ],
    headerContent: createProjectHeader('Provincia', [{ label: 'Godot 4' }, { label: 'Personal Project' }, { label: 'Early build' }], 'Build a colony. Bring it water. Take the valleys.'),
    content: (
      <div className="space-y-8 py-6">
        {createHighlightedSection('A living settlement', <p className="leading-relaxed text-gray-700">Provincia is my Roman colony builder, made with Godot 4 and built around water. You house your colonists, connect homes to sewers and aqueducts, and run the production chains that keep the town growing. An early build is free to play on Windows, macOS, and Linux, in 20 languages.</p>)}
        {createSectionHeader('From colony to battlefield')}
        {createFeatureList([
          { title: 'Water that matters', description: 'Water is simulated cell by cell. Aqueduct pressure depends on height and distance, and homes need it for their final upgrade.', color: 'bg-sky-500' },
          { title: 'From clay to roof tiles', description: 'Fourteen production buildings feed four stages of housing and a church that grows through five tiers.', color: 'bg-blue-500' },
          { title: 'Conquest', description: 'Your soldiers are your colonists. Arm them, set their formations, conquer five territories, and hold them against counterattacks.', color: 'bg-indigo-500' },
        ])}
        {createSectionHeader('Play it')}
        <p>Download the game on <a href="https://cybersaemi.itch.io/provincia" target="_blank" rel="noopener noreferrer">itch.io</a> or read more at <a href="https://provincia.ch" target="_blank" rel="noopener noreferrer">provincia.ch</a>.</p>
      </div>
    ),
  },
  {
    ...projectSummaries['remote-ball'],
    type: 'personal',
    tags: [
      { label: 'Personal Project', color: 'bg-green-100 text-green-800' },
      { label: 'Robotics' },
      { label: 'Control Systems' },
      { label: 'Embedded Systems' },
    ],
    metadata: {},
    carouselItems: [
      { type: 'model', src: '/models/robot-v2.glb', caption: 'Version 2: the current design, with two arms' },
      { type: 'model', src: '/Kugel_rerender6.glb', caption: 'Version 1: the original internal mechanism' },
    ],
    headerContent: createProjectHeader(
      'Remote Controlled Ball',
      [
        { label: 'Personal Project', color: 'bg-green-100 text-green-800' },
        { label: 'Robotics' },
        { label: 'Control Systems' },
        { label: 'Embedded Systems' },
      ],
      'A spherical robot controlled via smartphone through a web interface. The ball moves forward by spinning its inner mechanism and sideways by shifting an internal mass.'
    ),
    content: (
      <div className="space-y-8">
        <div>
          {createHighlightedSection(
            'Overview',
            <div>
          <p className="text-gray-700 leading-relaxed text-base">
                I built a remote-controlled spherical robot that can be controlled from a smartphone. The ball hosts its own web interface that I can connect to wirelessly, allowing me to control movement and direction in real-time.
              </p>
              <p className="text-gray-700 leading-relaxed text-base mt-4">
                In the first version, a copper rod connects the inner frame firmly to the outer ball shell, so the mechanism can transfer its motion to the ball.
          </p>
              <p className="text-gray-700 leading-relaxed text-base mt-4">
                I am now designing the second version: a Ø 220 mm clear shell with two arms that sit on the axle. The design currently has 294 parts, and 98 pieces to print.
              </p>
            </div>,
          'from-blue-500 to-purple-500',
          'bg-blue-50',
          'border-blue-200'
          )}
        </div>
        <div className="space-y-6 mt-16">
          {createSectionHeader('Version 2')}
          {createFeatureList([
            { title: 'Rolling', description: 'the main motor drives a ring gear on the inside of the shell' },
            { title: 'Steering', description: 'a motor climbs a U-shaped track with a ballast of coins, which shifts the centre of mass to one side' },
            { title: 'Arms', description: 'six stepper motors inside the ball drive the shoulders and joints through shafts that run out along the axle' },
            { title: 'Electronics', description: 'an ESP32-S3 controls the stepper drivers' },
          ])}
        </div>
        <div className="space-y-6 mt-16">
          {createSectionHeader('Version 1', 'from-purple-500 to-pink-500')}
          {createFeatureList([
            { title: 'Web Interface', description: 'website hosted on the ball, accessible from smartphone for control', color: 'bg-blue-500' },
            { title: 'Forward Movement', description: 'the entire inner mechanism spins around its own axis, propelling the ball forward', color: 'bg-green-500' },
            { title: 'Sideways Movement', description: 'a second motor shifts an internal mass, allowing the ball to move left or right', color: 'bg-purple-500' },
            { title: 'Mechanical Design', description: 'copper rod connects inner frame to outer shell, 3D model shows internal structure', color: 'bg-orange-500' },
          ])}
        </div>
        {createHighlightedSection(
          'Mechanical Design',
          <div>
          <p className="text-gray-700 leading-relaxed text-base">
              In version 1, the copper rod is firmly connected to the outer shell, creating a rigid connection between the inner frame and the ball.
            </p>
            <p className="text-gray-700 leading-relaxed text-base mt-4">
              For forward movement, the entire inner assembly rotates around its central axis. This rotation is transferred through the copper rod to the outer shell, causing the ball to roll forward. For sideways movement, a second motor shifts an internal mass to one side, tilting the ball and creating differential motion that results in left or right movement.
          </p>
          </div>
        )}
        <div className="space-y-4">
          {createSectionHeader('Skills Demonstrated', 'from-indigo-500 to-blue-500')}
          {createTechStack([
            { category: 'Control Theory', technology: 'PID control, stability analysis', color: 'bg-indigo-500' },
            { category: 'Embedded Systems', technology: 'ESP32-S3, stepper motor control', color: 'bg-blue-500' },
            { category: 'Hardware Integration', technology: 'sensors, actuators, communication modules', color: 'bg-green-500' },
            { category: 'CAD', technology: 'SolidCraft for version 2, Blender for version 1', color: 'bg-purple-500' },
          ])}
        </div>
      </div>
    ),
  },
  {
    ...projectSummaries['ball-on-plate'],
    type: 'personal',
    tags: [
      { label: 'ETH Project', color: 'bg-purple-100 text-purple-800' },
      { label: 'Control Systems' },
      { label: 'Path Planning' },
    ],
    metadata: {},
    carouselItems: [
      {
        type: 'custom',
        content: <BallOnPlateViewer eager />,
        caption: 'Interactive CAD · Soft Actor-Critic replay',
      },
      {
        type: 'image',
        src: '/BoaP/rrt_image.png',
        caption: 'RRT* path tree with ball-radius clearance around the planned trajectory',
      },
    ],
    headerContent: createProjectHeader(
      'Ball on a Plate',
      [
        { label: 'ETH Project', color: 'bg-purple-100 text-purple-800' },
        { label: 'Control Systems' },
        { label: 'Path Planning' },
      ],
      'A control system project from ETH implementing RRT, RRT*, and RRT* smart path planning algorithms for ball control via plate angle manipulation.'
    ),
    content: (
      <div className="space-y-8">
        <div className="mt-4">
          {createHighlightedSection(
            'Overview',
            <p className="text-gray-700 leading-relaxed text-base">
              Ball on a Plate is a control system project developed at ETH Zurich. A free ball rests on a tiltable plate; by commanding the plate angles you shape the ball&apos;s acceleration and steer it toward targets or through obstacle layouts. My focus was motion planning: RRT, RRT*, and RRT*-Smart paths that a lower-level controller can track on the real hardware.
            </p>,
            'from-blue-500 to-purple-500',
            'bg-blue-50',
            'border-blue-200'
          )}
        </div>

        <div className="space-y-6 mt-12">
          {createSectionHeader('System Overview', 'from-purple-500 to-pink-500')}
          <div className="space-y-4">
            <p className="text-gray-700 leading-relaxed text-base">
              The plant is a two-axis gimballed plate. Two motors set the pitch and roll; an overhead camera measures the ball position; a real-time loop closes the gap between desired waypoints and the physical ball. Tilting the plate couples gravity into planar acceleration, so even small angle errors compound quickly, which is why planning must respect ball radius, clearance, and reachable tilt limits.
            </p>
            {createFeatureList([
              { title: 'Actuation', description: 'two-axis plate tilt (pitch / roll), typically within about ±10°', color: 'bg-blue-500' },
              { title: 'Sensing', description: 'top-down vision for ball position on the plate plane', color: 'bg-green-500' },
              { title: 'Planning layer', description: 'RRT-family paths that account for ball thickness and obstacles', color: 'bg-purple-500' },
              { title: 'Tracking layer', description: 'low-level controller follows the planned waypoints on hardware', color: 'bg-orange-500' },
            ])}
          </div>
        </div>

        <div className="space-y-4 mt-12">
          {createSectionHeader('Test it yourself', 'from-amber-600 to-orange-500')}
          <p className="text-gray-700 leading-relaxed text-base">
            Move your mouse, or drag a finger, over the CAD machine to tilt the plate in X and Y and watch the ball accelerate downhill under the same gravity coupling a planner and controller have to fight on the real system.
          </p>
          <BallOnPlatePlayground />
        </div>

        <div className="space-y-6 mt-12">
          {createSectionHeader('Path Planning Implementation', 'from-indigo-500 to-blue-500')}
          <div className="space-y-4">
            <p className="text-gray-700 leading-relaxed text-base">
              I implemented three path planning algorithms for this project: RRT, RRT*, and RRT*-Smart. The carousel tree visualization shows the planned path with grey regions around the trajectory for the physical ball thickness and safety margin.
            </p>
            <div className="space-y-6">
              <h3 className="text-2xl md:text-3xl font-bold text-gray-900">
                Implemented Algorithms
              </h3>
              <div className="space-y-6">
                <div className="bg-white/70 rounded-xl p-6 md:p-7 border border-indigo-100">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:gap-6 md:gap-8 md:pl-6">
                    <div className="flex-shrink-0 w-8 h-8 rounded-lg bg-blue-100 border-2 border-blue-300 flex items-center justify-center mt-1">
                      <span className="text-blue-900 font-bold text-sm leading-none">1</span>
                    </div>
                    <div className="flex-1">
                      <h4 className="font-bold text-lg text-gray-900 mb-2 flex flex-wrap items-center gap-2">
                        Rapidly-Exploring Random Tree (RRT)
                        <span className="text-xs px-2 py-1 rounded-full bg-blue-100 text-blue-700 font-semibold">Classic</span>
                      </h4>
                      <p className="text-sm leading-relaxed text-gray-700">
                        I implemented the classic RRT algorithm for motion planning in cluttered environments. RRT incrementally grows a tree of collision-free states by sampling random points in the configuration space and connecting them to the nearest node if the straight-line path is obstacle-free. Because it aggressively explores large, unknown regions, it is very good at quickly finding a feasible path from start to goal – but that first path is usually quite suboptimal and jagged.
                      </p>
                    </div>
                  </div>
                </div>
                <div className="bg-white/70 rounded-xl p-6 md:p-7 border border-purple-100">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:gap-6 md:gap-8 md:pl-6">
                    <div className="flex-shrink-0 w-8 h-8 rounded-lg bg-purple-100 border-2 border-purple-300 flex items-center justify-center mt-1">
                      <span className="text-purple-900 font-bold text-sm leading-none">2</span>
                    </div>
                    <div className="flex-1">
                      <h4 className="font-bold text-lg text-gray-900 mb-2 flex flex-wrap items-center gap-2">
                        RRT*: Asymptotically Optimal RRT
                        <span className="text-xs px-2 py-1 rounded-full bg-purple-100 text-purple-700 font-semibold">Optimized</span>
                      </h4>
                      <p className="text-sm leading-relaxed text-gray-700">
                        To improve path quality, I implemented RRT*, which extends RRT with a cost-aware rewiring step. As the tree grows, each new node not only connects to the nearest state, but also chooses the parent that yields the lowest cost-to-come, and then &quot;rewires&quot; nearby nodes through this new state if it shortens their path. Over time, the tree converges to an asymptotically optimal solution: the path becomes shorter and smoother as more samples are added, at the cost of higher computation per iteration.
                      </p>
                    </div>
                  </div>
                </div>
                <div className="bg-white/70 rounded-xl p-6 md:p-7 border border-purple-100">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:gap-6 md:gap-8 md:pl-6">
                    <div className="flex-shrink-0 w-8 h-8 rounded-lg bg-indigo-100 border-2 border-indigo-300 flex items-center justify-center mt-1">
                      <span className="text-purple-900 font-bold text-sm leading-none">3</span>
                    </div>
                    <div className="flex-1">
                      <h4 className="font-bold text-lg text-gray-900 mb-2 flex flex-wrap items-center gap-2">
                        RRT*-Smart: Biased, Beacon-Guided Optimization
                        <span className="text-xs px-2 py-1 rounded-full bg-indigo-100 text-indigo-700 font-semibold">Advanced</span>
                      </h4>
                      <p className="text-sm leading-relaxed text-gray-700">
                        Finally, I implemented RRT*-Smart, which accelerates RRT*&apos;s convergence by combining online path smoothing with intelligent sampling. Once a first path is found, the algorithm optimizes the path by removing redundant waypoints and straightening segments, extracts &quot;beacon&quot; nodes along this optimized path, and biases future samples to lie in a region around these beacons, while still mixing in uniform samples for global exploration. This focused sampling around a continually re-optimized path lets RRT*-Smart reach high-quality paths much faster than plain RRT*, especially in cluttered environments.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        {createHighlightedSection(
          'Technical Implementation',
          <p className="text-gray-700 leading-relaxed text-base">
            The entire project, including all RRT algorithm implementations, is written in Python. The grey regions in the path visualization represent the physical ball thickness, ensuring that the planned trajectories account for the actual ball dimensions and provide safe navigation margins. Another team member implemented a controller that tracks the planned path.
          </p>
        )}
        <div className="space-y-4">
          {createSectionHeader('Skills Demonstrated', 'from-indigo-500 to-blue-500')}
          {createTechStack([
            { category: 'Path Planning', technology: 'RRT, RRT*, RRT* Smart algorithms', color: 'bg-indigo-500' },
            { category: 'Programming', technology: 'Python implementation', color: 'bg-green-500' },
            { category: 'Robotics', technology: 'motion planning, trajectory optimization', color: 'bg-purple-500' },
          ])}
        </div>
        <div className="space-y-3">
          {createSectionHeader('Project Context', 'from-blue-500 to-purple-500')}
          <p className="text-gray-700 leading-relaxed text-base">
            This project was developed as part of coursework at ETH Zurich, demonstrating advanced understanding of path planning algorithms, control theory, and their practical application in robotics systems.
          </p>
        </div>
      </div>
    ),
  },
  {
    ...projectSummaries['flora-ai'],
    type: 'hackathon',
    tags: [{ label: 'Hackathon' }, { label: 'St. Gallen' }, { label: 'March 2026' }],
    metadata: { location: 'St. Gallen', date: 'March 2026', place: '🥈 2nd Place (out of 26 teams)' },
    carouselItems: [
      { type: 'image', src: '/flora/zone-map.webp', caption: 'The zone map: four greenhouse zones and their condition' },
      { type: 'image', src: '/flora/crops.webp', caption: 'Inside a zone: crops, sensors, and the agent’s action queue' },
      { type: 'image', src: '/flora/mission-control.webp', caption: 'Mission control for the crew' },
    ],
    headerContent: createProjectHeader('Flora AI', [{ label: 'Hackathon' }, { label: 'St. Gallen' }, { label: 'March 2026' }], 'An AI agent that keeps a greenhouse on Mars alive.'),
    content: (
      <div className="space-y-8">
        {createHighlightedSection('Overview', <p>Syngenta’s challenge at StartHack 2026 was to feed four astronauts on Mars. Flora AI simulates a greenhouse with four zones and nine crops, and an AI agent runs it: it reads the sensors, spots problems, and acts on them. We built it in 36 hours and placed second out of 26 teams.</p>)}
        {createSectionHeader('How the agent works')}
        {createFeatureList([
          { title: 'Autonomous cycles', description: 'the agent checks the state of the greenhouse, decides what matters, and takes corrective action' },
          { title: 'Questions in plain language', description: 'the crew can ask why a zone is losing health, and the agent looks into it before answering' },
          { title: 'Nutrition', description: 'the simulation tracks how much of the crew’s needs each crop covers' },
          { title: 'Physical rig', description: 'an ESP8266 connects a real sensor demo to the software' },
        ])}
        {createSectionHeader('Tech Stack')}
        {createTechStack([
          { category: 'Frontend', technology: 'Next.js, React, TypeScript, Three.js' },
          { category: 'Backend', technology: 'Python (FastAPI)' },
          { category: 'Agent', technology: 'Claude on AWS Bedrock, Strands SDK' },
          { category: 'Hardware', technology: 'ESP8266 (C++)' },
        ])}
        {createSectionHeader('Try it')}
        <p>Open the <a href="https://flora.samuelbaumgartner.ch" target="_blank" rel="noopener noreferrer">live demo</a> or read the <a href="https://github.com/samuel-baumgartner/Start-Hack-26" target="_blank" rel="noopener noreferrer">source code</a>.</p>
      </div>
    ),
  },
  {
    ...projectSummaries['zurich-hack'],
    type: 'hackathon',
    tags: [
      { label: 'Hackathon', color: 'bg-blue-100 text-blue-800' },
      { label: 'Zürich' },
      { label: 'November 2025' },
      { label: 'Team of 3' },
    ],
    metadata: {
      location: 'Zürich',
      date: 'November 2025',
      teamSize: 'Team of 3',
      place: '🥈 2nd Place (out of 40 teams)',
      earnings: '💰 3k earnings',
    },
    carouselItems: [
      { type: 'image', src: '/Zuerich Hack/1.png' },
      { type: 'image', src: '/Zuerich Hack/2.png' },
      { type: 'image', src: '/Zuerich Hack/3.png' },
      { type: 'image', src: '/Zuerich Hack/4.png' },
      { type: 'video', src: 'https://www.youtube.com/watch?v=tGFbolKX4Ts' },
    ],
    headerContent: createProjectHeader(
      'Swiss AI Hackathon 2025 - "Guidely: AI Desktop Guidance Assistant"',
      [
        { label: 'Hackathon', color: 'bg-blue-100 text-blue-800' },
        { label: 'Zürich' },
        { label: 'November 2025' },
        { label: 'Team of 3' },
      ],
      'Guidely is a desktop application built for Swiss AI hack 2025. It helps users complete tasks on their computer by generating interactive, step-by-step tutorials.'
    ),
    content: (
      <div className="space-y-8">
        <div>
          {createHighlightedSection(
            'Overview',
            <p className="text-gray-700 leading-relaxed text-base">
              Guidely is a desktop application built for Swiss AI hack 2025. It helps users complete tasks on their computer by generating interactive, step-by-step tutorials. A user describes what they want to accomplish, and Guidely produces a guided workflow directly on top of the user's screen, highlighting exactly where to click and what to do next. The goal is to make unfamiliar software and multi-step actions accessible without searching manuals or videos.
            </p>,
          'from-blue-500 to-purple-500',
          'bg-blue-50',
          'border-blue-200'
          )}
        </div>
        <div className="space-y-6 mt-16">
          {createSectionHeader('Key Features', 'from-purple-500 to-pink-500')}
          {createFeatureList([
            { title: 'Natural-language task input', description: 'users type what they want to achieve.', color: 'bg-blue-500' },
            { title: 'Interactive on-screen guidance', description: 'overlays highlight the exact click targets.', color: 'bg-green-500' },
            { title: 'Step-by-step instructions', description: 'visual markers + text instructions in a side panel.', color: 'bg-purple-500' },
            { title: 'Context-aware workflows', description: 'guidance adapts to the current contents of the user\'s screen.', color: 'bg-orange-500' },
          ])}
        </div>
        {createHighlightedSection(
          'My Role',
          <p className="text-gray-700 leading-relaxed text-base">
            I built the core application, including the full AI guidance pipeline, the desktop integration, and the overlay system. I implemented all functional components within 23 hours, while my teammates focused on the pitch and business model.
          </p>
        )}
        {createHighlightedSection(
          'How it works',
          <p className="text-gray-700 leading-relaxed text-base">
            Guidely captures the user's screen, sends the screenshot to an OpenAI model to determine the next action and target UI element, and extracts the relevant text. A Python vision step then identifies the pixel location of that element on-screen. The application renders a blue highlight overlay at the correct position and shows the instruction in text form alongside it. This cycle continues until the entire workflow is completed.
          </p>,
          'from-indigo-500 to-blue-500',
          'bg-indigo-50',
          'border-indigo-200'
        )}
        <div className="space-y-3">
          {createSectionHeader('Project Video', 'from-red-500 to-pink-500')}
          <div className="w-full aspect-video rounded-2xl border border-gray-200/60 overflow-hidden">
            <iframe
              loading="lazy"
              src="https://www.youtube.com/embed/tGFbolKX4Ts"
              className="w-full h-full"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              title="Guidely Project Video"
            />
          </div>
        </div>
        <div className="space-y-4 bg-gradient-to-br from-orange-50 to-red-50/30 rounded-2xl p-7 md:p-9 border border-gray-200/60 ">
          {createSectionHeader('Challenges Overcome', 'from-orange-500 to-red-500')}
          <ul className="space-y-3 pt-1">
            <li className="flex items-start gap-3">
              <span className="text-orange-500 mt-1.5 font-bold text-lg">•</span>
              <span className="text-gray-700 leading-relaxed"><strong className="text-gray-900 font-semibold">Accurate on-screen element localization:</strong> mapping model outputs to actual pixel coordinates across different apps.</span>
            </li>
            <li className="flex items-start gap-3">
              <span className="text-orange-500 mt-1.5 font-bold text-lg">•</span>
              <span className="text-gray-700 leading-relaxed"><strong className="text-gray-900 font-semibold">Consistent step sequencing:</strong> ensuring the generated steps remain aligned with the live screen state.</span>
            </li>
            <li className="flex items-start gap-3">
              <span className="text-orange-500 mt-1.5 font-bold text-lg">•</span>
              <span className="text-gray-700 leading-relaxed"><strong className="text-gray-900 font-semibold">Low-latency interaction:</strong> keeping the guidance loop responsive and usable in real time.</span>
            </li>
          </ul>
        </div>
        <div className="space-y-4">
          {createSectionHeader('Tech Stack', 'from-indigo-500 to-blue-500')}
          {createTechStack([
            { category: 'Platform', technology: 'Electron desktop app (main process, preload layer, widget overlay)', color: 'bg-indigo-500' },
            { category: 'UI', technology: 'React + TypeScript', color: 'bg-blue-500' },
            { category: 'Styling', technology: 'Tailwind CSS + PostCSS', color: 'bg-green-500' },
            { category: 'AI/Vision pipeline', technology: 'OpenAI screenshot understanding + Python-based text/element localization', color: 'bg-purple-500' },
            { category: 'Build/bundling', technology: 'standard Electron + React toolchain (configured via project scripts)', color: 'bg-orange-500' },
          ])}
        </div>
      </div>
    ),
  },
  {
    ...projectSummaries['nasa-hack'],
    type: 'hackathon',
    tags: [
      { label: 'Hackathon', color: 'bg-blue-100 text-blue-800' },
      { label: 'Lucerne' },
      { label: 'October 2025' },
      { label: 'Team of 5' },
    ],
    metadata: {
      location: 'Lucerne',
      date: 'October 2025',
      teamSize: 'Team of 5',
      place: '🥉 3rd Place',
    },
    carouselItems: [
      { type: 'image', src: '/Nasa Hack/1.png' },
      { type: 'image', src: '/Nasa Hack/2.png' },
      { type: 'image', src: '/Nasa Hack/3.png' },
      { type: 'video', src: 'https://www.youtube.com/watch?v=XYicrR4ybDM&t=25s' },
    ],
    headerContent: createProjectHeader(
      'NASA Space Apps Challenge 2025 – "Data Pathways to Healthy Cities" | UrbanLens',
      [
        { label: 'Hackathon', color: 'bg-blue-100 text-blue-800' },
        { label: 'Lucerne' },
        { label: 'October 2025' },
        { label: 'Team of 5' },
      ],
      'UrbanLens is a web platform built during the NASA Space Apps Challenge in Lucerne. We tackled the theme Data Pathways to Healthy Cities and Human Settlements by creating an interactive map of Zurich that overlays diverse environmental datasets.'
    ),
    content: (
      <div className="space-y-8">
        <div>
          {createHighlightedSection(
            'Overview',
          <p className="text-gray-700 leading-relaxed text-base">
            UrbanLens is a web platform built during the NASA Space Apps Challenge in Lucerne. We tackled the theme Data Pathways to Healthy Cities and Human Settlements by creating an interactive map of Zurich that overlays diverse environmental datasets. We consolidated heterogeneous sources into a single pipeline, analyzed them in Python, and used unsupervised machine learning to detect urban anomalies. The results are visualized as layered, explorable insights for city-scale health and sustainability.
            </p>,
          'from-blue-500 to-purple-500',
          'bg-blue-50',
          'border-blue-200'
          )}
        </div>
        <div className="space-y-8 mt-16">
          {createSectionHeader('Key Features', 'from-purple-500 to-pink-500')}
          <div className="bg-gradient-to-br from-cyan-50/60 via-blue-50/40 to-indigo-50/30 rounded-2xl p-7 md:p-9 border border-gray-200/60 ">
            <p className="text-gray-800 mb-6 font-semibold text-lg md:text-xl">Multi-layer environmental dashboard for Zurich, including:</p>
            {createFeatureList([
              { title: 'Surface Temperature', description: '(NASA/ESA Earthdata)', color: 'bg-blue-500' },
              { title: 'Soil Sealing / Imperviousness', description: '(Earthdata)', color: 'bg-green-500' },
              { title: 'Air Pollution', description: '(OpenSense map + inverse-distance interpolation)', color: 'bg-orange-500' },
              { title: 'Population Density', description: '(NASA datasets)', color: 'bg-purple-500' },
              { title: 'Public Land Use', description: '(City of Zurich open data)', color: 'bg-pink-500' },
              { title: 'Tree Cover / Vegetation', description: '(NASA data)', color: 'bg-emerald-500' },
              { title: 'Transportation Reachability Layer', description: '(travel range within 10 minutes)', color: 'bg-cyan-500' },
            ])}
            <div className="mt-8 pt-6 border-t border-blue-200/60">
              <h3 className="text-xl md:text-2xl font-bold text-gray-900 mb-4">Core Capabilities</h3>
              <div className="grid md:grid-cols-1 gap-4">
                <div>
                  <div className="flex items-start gap-3">
                    <div className="flex-shrink-0 w-2 h-2 rounded-full bg-current mt-2.5"></div>
                    <p className="text-gray-700 leading-relaxed text-base md:text-lg">Automated ingestion and alignment of satellite + city datasets into a unified grid</p>
                  </div>
                </div>
                <div>
                  <div className="flex items-start gap-3">
                    <div className="flex-shrink-0 w-2 h-2 rounded-full bg-current mt-2.5"></div>
                    <p className="text-gray-700 leading-relaxed text-base md:text-lg">Unsupervised anomaly detection to identify unusual environmental patterns</p>
                  </div>
                </div>
                <div>
                  <div className="flex items-start gap-3">
                    <div className="flex-shrink-0 w-2 h-2 rounded-full bg-current mt-2.5"></div>
                    <p className="text-gray-700 leading-relaxed text-base md:text-lg">Interactive web map to explore anomalies and underlying layers spatially</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        {createHighlightedSection(
          'My Role',
          <p className="text-gray-700 leading-relaxed text-base">
            I built the Python API, ran the entire analysis pipeline in Jupyter Notebook, and implemented the transportation data layer that computes and visualizes 10-minute travel reachability across the city.
          </p>
        )}
        <div className="space-y-4">
          {createSectionHeader('Public Transport', 'from-indigo-500 to-blue-500')}
          <p className="text-gray-700 leading-relaxed text-base mb-4">
            I retrieved public transport data from an external API and used it to compute the area that can be reached within 10 minutes from any given point. Based on this reachable region, I then calculated a transport-accessibility score for every location on the map, reflecting how well each area is served by public transport.
          </p>
          <Image
            src="/Nasa Hack/3.png"
            width={816}
            height={649}
            sizes="(max-width: 1128px) calc(100vw - 48px), 1080px"
            alt="Public Transport"
            className="w-full rounded-xl border border-gray-200"
          />
        </div>
        <div className="space-y-3">
          {createSectionHeader('Project Video', 'from-red-500 to-pink-500')}
          <div className="w-full aspect-video rounded-2xl border border-gray-200/60 overflow-hidden">
            <iframe
              loading="lazy"
              src="https://www.youtube.com/embed/XYicrR4ybDM?start=25"
              className="w-full h-full"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              title="UrbanLens Project Video"
            />
          </div>
        </div>
        <div className="space-y-4 bg-gradient-to-br from-orange-50 to-red-50/30 rounded-2xl p-7 md:p-9 border border-gray-200/60 ">
          {createSectionHeader('Challenges Overcome', 'from-orange-500 to-red-500')}
          <ul className="space-y-3 pt-1">
            <li className="flex items-start gap-3">
              <span className="text-orange-500 mt-1.5 font-bold text-lg">•</span>
              <span className="text-gray-700 leading-relaxed"><strong className="text-gray-900 font-semibold">Heterogeneous data formats:</strong> merged sources with different projections, resolutions, and grids into a single aligned dataset</span>
            </li>
            <li className="flex items-start gap-3">
              <span className="text-orange-500 mt-1.5 font-bold text-lg">•</span>
              <span className="text-gray-700 leading-relaxed"><strong className="text-gray-900 font-semibold">No labeled ground truth:</strong> designed a robust unsupervised pipeline to surface meaningful urban anomalies</span>
            </li>
            <li className="flex items-start gap-3">
              <span className="text-orange-500 mt-1.5 font-bold text-lg">•</span>
              <span className="text-gray-700 leading-relaxed"><strong className="text-gray-900 font-semibold">Real-time visualization:</strong> ensured the frontend could render multiple heavy geospatial layers smoothly</span>
            </li>
          </ul>
        </div>
        <div className="space-y-4">
          {createSectionHeader('Tech Stack', 'from-indigo-500 to-blue-500')}
          {createTechStack([
            { category: 'Frontend', technology: 'React, Next.js', color: 'bg-indigo-500' },
            { category: 'Backend', technology: 'Python (FastAPI)', color: 'bg-blue-500' },
            { category: 'Data/ML', technology: 'Jupyter Notebook, scikit-learn (Isolation Forest)', color: 'bg-green-500' },
            { category: 'Geospatial', technology: 'GeoPandas, Rasterio', color: 'bg-purple-500' },
            { category: 'Deployment', technology: 'Vercel', color: 'bg-orange-500' },
          ])}
        </div>
      </div>
    ),
  },
  {
    ...projectSummaries['start-hack'],
    type: 'hackathon',
    tags: [
      { label: 'Hackathon', color: 'bg-blue-100 text-blue-800' },
      { label: 'St Gallen' },
      { label: '2024' },
      { label: 'Team of 4' },
    ],
    metadata: {
      location: 'St Gallen',
      date: '2024',
      teamSize: 'Team of 4',
    },
    carouselItems: [
      { type: 'image', src: '/Start Hack/1.png' },
      { type: 'image', src: '/Start Hack/2.png' },
      { type: 'image', src: '/Start Hack/3.png' },
      { type: 'image', src: '/Start Hack/4.png' },
    ],
    headerContent: createProjectHeader(
      'StartHack 2024 | Progress Pact',
      [
        { label: 'Hackathon', color: 'bg-blue-100 text-blue-800' },
        { label: 'St Gallen' },
        { label: '2024' },
        { label: 'Team of 4' },
      ],
      'A web app to improve workplace well-being through AI coaching, gamified goal tracking, and social engagement.'
    ),
    content: (
      <div className="space-y-8">
        <div>
          {createHighlightedSection(
            'Overview',
            <div>
          <p className="text-gray-700 leading-relaxed text-base">
                Progress Pact is a comprehensive web application designed to cultivate happiness and wellness among employees while fostering connections across different departments, languages, and geographical locations. Built for the Belimo Challenge at StartHack 2024 (St. Gallen), our platform aims to dismantle barriers and envision a world where universal health and well-being are attainable for all. We advanced to the finalist stage and narrowly missed winning the challenge.
              </p>
              <p className="text-gray-700 leading-relaxed text-base mt-4">
                Our mission is to create a holistic solution that integrates AI-powered coaching, gamified goal tracking, multilingual communication, and social engagement into a single, cohesive platform that transforms workplace culture and employee well-being.
          </p>
            </div>,
            'from-blue-500 to-purple-500',
            'bg-blue-50',
            'border-blue-200'
          )}
        </div>
        <div className="space-y-4">
          {createSectionHeader('Core Concept', 'from-green-500 to-emerald-500')}
          <p className="text-gray-700 mb-3">
            Progress Pact promotes holistic well-being through four pillars:
          </p>
          {createFeatureList([
            { title: 'Health & Exercise', description: 'realistic, AI-guided routines and goals.', color: 'bg-blue-500' },
            { title: 'Nutrition & Lifestyle', description: 'tracking balance and daily habits.', color: 'bg-green-500' },
            { title: 'Social Interaction & Events', description: 'discovering and joining activities that build community.', color: 'bg-purple-500' },
            { title: 'Workplace Culture', description: 'making well-being part of everyday company life.', color: 'bg-orange-500' },
          ])}
        </div>
        <div className="space-y-6 mt-16">
          {createSectionHeader('Key Features', 'from-purple-500 to-pink-500')}
          <div className="space-y-8">
            <div className="space-y-3">
              <Image
                src="/Start Hack/2.png"
                width={1914}
                height={1079}
                sizes="(max-width: 1128px) calc(100vw - 48px), 1080px"
                alt="AI Coach Feature"
                className="w-full rounded-2xl border border-gray-200/60 transition-all duration-300"
              />
              <div>
                <h3 className="text-2xl md:text-3xl font-extrabold text-gray-900 mb-2">AI Coach</h3>
                <p className="text-gray-700 leading-relaxed">
                  Powered by artificial intelligence, our coaching feature provides personalized training regimens and guidance tailored to individual goals. The AI coach adapts to each user's unique needs, offering real-time support and motivation to help employees achieve their wellness objectives.
                </p>
              </div>
            </div>
            <div className="space-y-3">
              <Image
                src="/Start Hack/4.png"
                width={1916}
                height={1078}
                sizes="(max-width: 1128px) calc(100vw - 48px), 1080px"
                alt="SMART Goals Feature"
                className="w-full rounded-2xl border border-gray-200/60 transition-all duration-300"
              />
              <div>
                <h3 className="text-2xl md:text-3xl font-extrabold text-gray-900 mb-2">Goals</h3>
                <p className="text-gray-700 leading-relaxed">
                  Users can establish objectives across various facets of life, accompanied by incentives to foster goal attainment. The system provides comprehensive tracking and gamified rewards that motivate continuous progress and achievement.
          </p>
              </div>
            </div>
            <div className="bg-gradient-to-br from-blue-50 to-cyan-50/50 rounded-2xl p-7 md:p-8 border border-gray-200/60 ">
              <h3 className="text-xl md:text-2xl font-bold text-gray-900 mb-2">Multilingual Chat</h3>
          <p className="text-gray-700 leading-relaxed text-base">
                With automatic translation capabilities, our chat feature enables seamless interaction among employees, irrespective of their preferred language, breaking down communication barriers in diverse, global workplaces.
          </p>
        </div>
        <div className="space-y-3">
              <Image
                src="/Start Hack/3.png"
                width={1913}
                height={1089}
                sizes="(max-width: 1128px) calc(100vw - 48px), 1080px"
                alt="Events System Feature"
                className="w-full rounded-2xl border border-gray-200/60 transition-all duration-300"
              />
              <div>
                <h3 className="text-2xl md:text-3xl font-extrabold text-gray-900 mb-2">Events</h3>
                <p className="text-gray-700 leading-relaxed">
                  Discover and engage in events aligned with personal interests, facilitating connections with like-minded individuals and offering rewards for participation, either from the company or through the avatar. This feature promotes social interaction and helps build a stronger, more connected workplace community.
                </p>
              </div>
            </div>
            <div className="bg-gradient-to-br from-purple-50 to-pink-50/50 rounded-2xl p-7 md:p-8 border border-gray-200/60 mt-8">
              <h3 className="text-xl md:text-2xl font-bold text-gray-900 mb-2">Feedback with an Avatar</h3>
              <p className="text-gray-700 leading-relaxed text-base">
                Employing an animated avatar, our platform delivers instantaneous responses in the form of delayed rewards and consequences, aiding users in anticipating their emotional states based on their actions. This innovative approach to behavioral feedback enhances user engagement and promotes self-awareness.
              </p>
            </div>
          </div>
        </div>
        <div className="space-y-4">
          {createSectionHeader('Tech Stack', 'from-indigo-500 to-blue-500')}
          {createTechStack([
            { category: 'Frontend/Backend', technology: 'Next.js (React)', color: 'bg-indigo-500' },
            { category: 'Database/ORM', technology: 'Prisma', color: 'bg-blue-500' },
            { category: 'Auth', technology: 'NextAuth', color: 'bg-green-500' },
            { category: 'UI', technology: 'shadcn/ui', color: 'bg-purple-500' },
            { category: 'Hosting', technology: 'Vercel', color: 'bg-orange-500' },
            { category: '3D', technology: 'custom Blender models', color: 'bg-pink-500' },
            { category: 'AI Coach', technology: 'ChatGPT with user-context integration', color: 'bg-cyan-500' },
          ])}
        </div>
        <div className="space-y-3 bg-gradient-to-br from-blue-50 via-purple-50/50 to-blue-50 rounded-2xl p-7 md:p-9 border border-gray-200/60 ">
          {createSectionHeader('Result', 'from-blue-500 to-purple-500')}
          <p className="text-gray-700 leading-relaxed text-base pt-1">
            In 36 hours, we delivered a fully functional prototype featuring real-time chat, goal tracking, event creation, AI coaching, and a 3D animated avatar, combining AI, gamification, and workplace psychology into one cohesive platform.
          </p>
        </div>
      </div>
    ),
  },
  {
    ...projectSummaries['overleaf-selfhosted'],
    type: 'personal',
    tags: [
      { label: 'ETH Project', color: 'bg-purple-100 text-purple-800' },
      { label: 'DevOps' },
      { label: 'Infrastructure' },
      { label: 'Self-Hosting' },
    ],
    metadata: {},
    carouselItems: [
      { type: 'image', src: '/overleaf/image.png' },
    ],
    headerContent: createProjectHeader(
      'Self-Hosted Overleaf with Automated TrueNAS Backups',
      [
        { label: 'ETH Project', color: 'bg-purple-100 text-purple-800' },
        { label: 'DevOps' },
        { label: 'Infrastructure' },
        { label: 'Self-Hosting' },
      ],
      'A self-hosted Overleaf deployment running on ETH servers for internal ETH use, with comprehensive documentation, automated setup scripts, Docker Compose, nginx reverse proxy, and automated TrueNAS backups.'
    ),
    content: (
      <div className="space-y-8">
        {createHighlightedSection(
          'Overview',
          <p className="text-gray-700 leading-relaxed text-base">
            This project deploys a self-hosted Overleaf Community Edition running on <strong className="text-gray-900">ETH servers for internal ETH use</strong>. I wrote comprehensive documentation and automated setup scripts (install.sh and update.sh) to enable easy deployment and maintenance. The system runs fully containerised behind nginx with TLS, with all project data and databases backed up to a dedicated TrueNAS SMB share. The entire infrastructure is production-ready and currently serving ETH users.
          </p>,
          'from-blue-500 to-purple-500',
          'bg-blue-50',
          'border-blue-200'
        )}
        <div className="space-y-6 mt-16">
          {createSectionHeader('Key Features', 'from-purple-500 to-pink-500')}
          {createFeatureList([
            { title: 'Containerised Overleaf Stack', description: 'Docker Compose setup with Overleaf CE, MongoDB replica sets, and Redis, configured for reliable startup', color: 'bg-blue-500' },
            { title: 'Reverse Proxy and TLS', description: 'nginx front-end with HTTPS termination using dedicated certificates, Overleaf bound to 127.0.0.1:4242 internally', color: 'bg-green-500' },
            { title: 'Automated Backups', description: 'nightly systemd-driven backup job that dumps MongoDB and syncs Overleaf data volumes to TrueNAS SMB share', color: 'bg-purple-500' },
            { title: 'Update Workflow', description: 'dedicated update.sh script to pull new Docker images and update TeX Live packages without touching user data', color: 'bg-orange-500' },
            { title: 'Documentation and Setup Scripts', description: 'I wrote comprehensive documentation and automated install.sh/update.sh scripts for easy deployment and maintenance', color: 'bg-pink-500' },
          ])}
        </div>
        <div className="space-y-6">
          {createSectionHeader('Technical Details', 'from-indigo-500 to-blue-500')}
          <div className="space-y-4">
            <p className="text-gray-700 leading-relaxed text-base">
              The system runs on <strong className="text-gray-900">ETH infrastructure</strong> (Proxmox-hosted Ubuntu VM) with AVX-capable virtual CPU for MongoDB. I developed the installation script (install.sh) that automates Docker Compose v2 setup, prepares the /overleaf directory, and configures the docker-compose file with Mongo replicaSet and Redis settings. Overleaf listens on 127.0.0.1:4242 behind nginx with TLS termination, serving <strong className="text-gray-900">internal ETH users</strong>.
            </p>
            <p className="text-gray-700 leading-relaxed text-base">
              A systemd unit manages the Docker stack lifecycle. The sharelatex container includes a full TeX Live distribution, with packages updated via tlmgr as needed.
            </p>
            <div className="bg-gradient-to-br from-amber-50/60 via-orange-50/40 to-yellow-50/30 rounded-xl p-7 md:p-8 border border-gray-200/60 ">
              <h3 className="text-xl font-semibold text-gray-900 mb-3">Storage and Backup Architecture</h3>
              <p className="text-gray-700 leading-relaxed mb-3">
                A TrueNAS pool and dataset are configured as an SMB share, mounted at /backup on the Ubuntu VM. A nightly systemd timer triggers a backup script that runs mongodump and rsyncs Overleaf data, MongoDB, and Redis volumes into date-stamped folders on the TrueNAS share.
              </p>
              <p className="text-gray-700 leading-relaxed">
                The update.sh script pulls newer Docker images, restarts the stack, and optionally updates TeX Live packages, all without reinstalling or reconfiguring the system.
          </p>
            </div>
          </div>
        </div>
        {createHighlightedSection(
          'TrueNAS Configuration',
          <p className="text-gray-700 leading-relaxed text-base">
            I configured the TrueNAS system from scratch, setting up the storage pool, datasets, and SMB share with proper access controls. This provides reliable, scalable storage for the backup system.
          </p>
        )}
        <div className="space-y-4">
          {createSectionHeader('Skills Demonstrated', 'from-indigo-500 to-blue-500')}
          {createTechStack([
            { category: 'Linux and Virtualisation', technology: 'provisioning and tuning VMs under Proxmox, including CPU features, partitioning, and resource management', color: 'bg-indigo-500' },
            { category: 'Containerisation and Orchestration', technology: 'Docker Compose configuration for multi-service stacks (Overleaf, MongoDB replica set, Redis) and systemd integration', color: 'bg-blue-500' },
            { category: 'Networking and Web Services', technology: 'nginx reverse proxy setup with HTTPS, local binding of application ports, and certificate handling', color: 'bg-green-500' },
            { category: 'Storage and Backup', technology: 'TrueNAS pool and SMB share configuration, CIFS mounting on Linux, and robust backup scripting with mongodump and rsync', color: 'bg-purple-500' },
            { category: 'Automation and Documentation', technology: 'Bash scripting for reproducible install/update workflows and updating existing deployment guides to match the new architecture', color: 'bg-orange-500' },
          ])}
        </div>
      </div>
    ),
  },
];

