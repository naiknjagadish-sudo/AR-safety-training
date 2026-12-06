/**
 * js/data.js
 * Centralized educational curriculum, scenarios, PPE catalog, 24-question assessment bank,
 * and open-licensed Wikimedia Commons photography metadata for ForgeSafe AR.
 *
 * Disclaimer: All scenarios are educational training exercises and must never replace
 * site-specific risk assessments, SOPs, trained supervision, or approved emergency plans.
 */

(function () {
  'use strict';

  function makeSvgFallback(title, subtitle) {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="420" viewBox="0 0 800 420">
      <rect width="800" height="420" fill="#0f1e36"/>
      <rect x="24" y="24" width="752" height="372" rx="6" fill="none" stroke="#223b66" stroke-width="2" stroke-dasharray="8 6"/>
      <rect x="0" y="0" width="800" height="8" fill="#f59e0b"/>
      <circle cx="400" cy="155" r="38" fill="#172b4d" stroke="#f59e0b" stroke-width="3"/>
      <path d="M388 155h24M400 143v24" stroke="#f59e0b" stroke-width="3" stroke-linecap="round"/>
      <text x="400" y="232" text-anchor="middle" fill="#ffffff" font-family="Segoe UI, Arial, sans-serif" font-size="22" font-weight="700">${title}</text>
      <text x="400" y="264" text-anchor="middle" fill="#94a3b8" font-family="Segoe UI, Arial, sans-serif" font-size="14">${subtitle}</text>
      <text x="400" y="315" text-anchor="middle" fill="#fbbf24" font-family="Consolas, monospace" font-size="12">OFFLINE SCHEMATIC FALLBACK · AR SAFETY</text>
    </svg>`;
    return 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(svg);
  }

  const PHOTOS = {
    miningTeam: {
      url: './assets/images/mining-team.jpg',
      alt: 'Underground mining crew wearing helmets and cap lamps inside a mine drift',
      caption: 'Underground mining operations require continuous ground-support awareness, lighting, and team communication.',
      title: 'Underground Mining team.jpg',
      author: 'Shahir Chundra',
      license: 'CC BY-SA 4.0',
      sourceUrl: 'https://commons.wikimedia.org/wiki/File:Underground_Mining_team.jpg',
      fallback: makeSvgFallback('Underground Mining Operations', 'Ground control, ventilation, and cap-lamp visibility')
    },
    haulTruckBlindZones: {
      url: './assets/images/haul-truck-blind-zones.jpg',
      alt: 'NIOSH technical diagram illustrating visibility blind zones around a large mining haul truck',
      caption: 'NIOSH visibility diagram: large blind zones exist in front, behind, and beside mining haul trucks.',
      title: 'Blind zones around a typical haul truck.jpg',
      author: 'NIOSH (U.S. CDC / Federal Government)',
      license: 'Public Domain',
      sourceUrl: 'https://commons.wikimedia.org/wiki/File:Blind_zones_around_a_typical_haul_truck.jpg',
      fallback: makeSvgFallback('Haul Truck Blind Zones (NIOSH)', 'Never enter equipment travel paths without radio confirmation')
    },
    cncFacility: {
      url: './assets/images/cnc-facility.jpg',
      alt: 'Industrial CNC machining workshop floor with enclosed machine tools and marked walkways',
      caption: 'CNC manufacturing facility showing enclosed machining centers and structured shop-floor aisles.',
      title: 'CNC Machine Facility.jpg',
      author: 'Antoniusaw',
      license: 'CC BY-SA 4.0',
      sourceUrl: 'https://commons.wikimedia.org/wiki/File:CNC_Machine_Facility.jpg',
      fallback: makeSvgFallback('CNC Manufacturing Workshop', 'Machine enclosures, interlocking guards, and aisle clearance')
    },
    millingFactory: {
      url: './assets/images/milling-factory.jpg',
      alt: 'Heavy milling machinery in a metal manufacturing factory',
      caption: 'Heavy milling workcells require strict lockout/tagout (LOTO) and chip/rotating-spindle protection.',
      title: 'Milling machines in the Xcentric Ripper Int. factory.jpg',
      author: 'Ana 2016',
      license: 'CC BY-SA 4.0',
      sourceUrl: 'https://commons.wikimedia.org/wiki/File:Milling_machines_in_the_Xcentric_Ripper_Int._factory.jpg',
      fallback: makeSvgFallback('Heavy Milling Workcells', 'Rotating spindle hazards, LOTO isolation, and crane rigging')
    },
    weldingWorkshop: {
      url: './assets/images/welding-workshop.jpg',
      alt: 'Metal fabrication worker welding with arc flash sparks and protective helmet',
      caption: 'Hot work and welding require spark containment, ventilation, and removal of flammables.',
      title: 'Welder at work (Unsplash).jpg',
      author: 'Chetan Menaria',
      license: 'CC0 1.0 (Public Domain)',
      sourceUrl: 'https://commons.wikimedia.org/wiki/File:Welder_at_work_(Unsplash).jpg',
      fallback: makeSvgFallback('Hot Work & Welding Safety', 'Spark containment, fire watch, and welding PPE')
    },
    ppeEquipment: {
      url: './assets/images/ppe-equipment.jpg',
      alt: 'Industrial safety helmet, clear safety goggles, and leather protective work gloves',
      caption: 'Core industrial PPE kit: impact-rated helmet, sealed eye protection, and task-appropriate work gloves.',
      title: 'Occupational Safety Equipment.jpg',
      author: 'Atlantic Training LLC',
      license: 'CC BY-SA 3.0',
      sourceUrl: 'https://commons.wikimedia.org/wiki/File:Occupational_Safety_Equipment.jpg',
      fallback: makeSvgFallback('Personal Protective Equipment', 'Helmet, eye protection, and task-specific gloves')
    },
    workerPpe: {
      url: './assets/images/worker-ppe.jpg',
      alt: 'Industrial worker wearing safety helmet, high-visibility vest, and particulate respirator',
      caption: 'Example worker wearing helmet, high-visibility garment, and respirator (for visual study & AI demo testing).',
      title: 'Safety and work.jpg',
      author: 'Chmee2',
      license: 'CC BY-SA 3.0 / GFDL',
      sourceUrl: 'https://commons.wikimedia.org/wiki/File:Safety_and_work.jpg',
      fallback: makeSvgFallback('Worker PPE Reference Photo', 'Hard hat, high-visibility vest, and respiratory gear')
    },
    fireExtinguisher: {
      url: './assets/images/fire-extinguisher.jpg',
      alt: 'Standard red portable fire extinguisher mounted at an indoor safety station',
      caption: 'Portable fire extinguisher station—verify pressure gauge, tamper pin, class rating, and unobstructed access.',
      title: 'Fire Extinguisher.JPG',
      author: 'David / Wikimedia Commons',
      license: 'CC BY-SA 2.5',
      sourceUrl: 'https://commons.wikimedia.org/wiki/File:Fire_Extinguisher.JPG',
      fallback: makeSvgFallback('Fire Suppression Equipment', 'Verify class rating and keep exit path behind you')
    }
  };

  const PLATFORM_BENEFITS = [
    {
      title: 'Safe Practical Learning',
      description: 'Trainees practice responding to rockfalls, unguarded machinery, electrical faults, and chemical spills without exposing themselves or equipment to real harm.'
    },
    {
      title: 'Better Hazard Awareness',
      description: 'Interactive mining and factory inspection tasks build visual scanning habits for subtle warning signs before learners enter active industrial zones.'
    },
    {
      title: 'Improved PPE Knowledge',
      description: 'Structured gear comparisons and task-based selection drills clarify why specific helmets, goggles, respirators, and gloves fit each hazard profile.'
    },
    {
      title: 'Interactive Vocational Training',
      description: 'Three.js 3D scenes, WebXR/camera preview support, and decision-based checkpoints replace passive memorization with active problem solving.'
    },
    {
      title: 'Repeatable Scenarios',
      description: 'Learners can reset and repeat any mining, manufacturing, hazard, or emergency drill as many times as needed to reinforce safe judgment.'
    },
    {
      title: 'Less Reliance on Classroom-Only Learning',
      description: 'Provides accessible pre-shift, workshop, and lab reinforcement across desktop, tablet, and mobile browsers alongside instructor-led guidance.'
    },
    {
      title: 'Performance Evaluation',
      description: 'Automatic quiz scoring, scenario completion logs, and attempt history give trainees and instructors clear visibility into strengths and review gaps.'
    }
  ];

  const MODULES = [
    {
      id: 'mining',
      code: 'MOD-01',
      title: 'Mining Safety Foundations',
      category: 'Mining',
      view: 'mining',
      duration: '25 min',
      photo: PHOTOS.miningTeam,
      summary: 'Ground control, underground ventilation & gas monitoring, mobile equipment blind spots, trailing cables, and emergency escapeways.',
      objectives: ['Recognize rockfall and unstable brow signs', 'Respond to gas/ventilation alarms', 'Maintain haulage clearance and LOTO']
    },
    {
      id: 'manufacturing',
      code: 'MOD-02',
      title: 'Manufacturing Shop-Floor Safety',
      category: 'Manufacturing',
      view: 'manufacturing',
      duration: '25 min',
      photo: PHOTOS.cncFacility,
      summary: 'Machine guarding & interlocks, rotating machinery hazards, electrical safety, hot-work fire control, chemical SDS, and housekeeping.',
      objectives: ['Verify machine guards and E-stop access', 'Control hot work and chemical spills', 'Apply LOTO before clearing jams']
    },
    {
      id: 'simulator',
      code: 'MOD-03',
      title: 'AR & 3D Environment Simulator',
      category: 'Mining & Manufacturing',
      view: 'simulator',
      duration: '20 min',
      photo: PHOTOS.millingFactory,
      summary: 'Interactive Three.js mining tunnel and workshop floor with clickable 3D hazard checkpoints, WebXR capability check, and simulated camera overlay.',
      objectives: ['Inspect 3D mining & factory scenes', 'Complete 10 interactive safety checkpoints', 'Test WebXR / camera overlay safely']
    },
    {
      id: 'ppe',
      code: 'MOD-04',
      title: 'PPE Selection & AI Vision Demo',
      category: 'PPE & Vision',
      view: 'ppe',
      duration: '20 min',
      photo: PHOTOS.ppeEquipment,
      summary: 'Comprehensive reference for 8 PPE categories, 5 task-based kit challenges, and an honest TensorFlow.js COCO-SSD computer vision demo.',
      objectives: ['Match PPE to task risk assessments', 'Avoid unsafe gear near rotating shafts', 'Understand general AI vs PPE models']
    },
    {
      id: 'hazards',
      code: 'MOD-05',
      title: 'Hazard Identification Practice',
      category: 'Mining & Manufacturing',
      view: 'hazards',
      duration: '20 min',
      photo: PHOTOS.weldingWorkshop,
      summary: 'Nine decision scenarios across mining rockfalls, ventilation, vehicles, oil spills, damaged cables, unguarded machines, storage, and fire.',
      objectives: ['Spot active workplace hazards early', 'Select immediate containment actions', 'Retry and review corrective logic']
    },
    {
      id: 'emergency',
      code: 'MOD-06',
      title: 'Emergency Response Drills',
      category: 'Emergency & Assessment',
      view: 'emergency',
      duration: '15 min',
      photo: PHOTOS.fireExtinguisher,
      summary: 'Multi-step educational drills for fire incidents, electrical shock rescue safety, chemical spills, mine emergencies, and site evacuation.',
      objectives: ['Prioritize personal and responder safety', 'Follow site alarms and muster points', 'Coordinate with trained responders']
    }
  ];

  const MINING_TOPICS = [
    {
      num: '01',
      title: 'Underground Mine Awareness',
      badge: 'SITE ORIENTATION',
      summary: 'Underground drifts present confined visibility, uneven floors, passing haulage equipment, and changing air conditions. Always check in via the site tag board and walk in designated travelways.',
      points: [
        'Use personal tag-in/tag-out systems before going underground.',
        'Maintain clear cap-lamp illumination and high-visibility clothing.',
        'Never enter uninspected or unventilated workings alone.'
      ]
    },
    {
      num: '02',
      title: 'Rockfall & Ground Instability',
      badge: 'GROUND CONTROL',
      summary: 'Uncontrolled falls of ground remain one of the most severe mining hazards. Fresh cracks, popping sounds, bent mesh, or dripping water from joints can indicate roof or rib instability.',
      points: [
        'Never step or work beyond the last row of installed rock bolts/support.',
        'Inspect roof and ribs ("sound and scale") only with approved scaling bars from supported ground.',
        'Report loose slabs and barricade affected drift sections immediately.'
      ]
    },
    {
      num: '03',
      title: 'Ventilation & Gas Hazard Awareness',
      badge: 'ATMOSPHERIC SAFETY',
      summary: 'Mine ventilation dilutes diesel exhaust, dust, methane (CH4), carbon monoxide (CO), and hydrogen sulfide (H2S) while supplying breathable oxygen (>= 19.5%).',
      points: [
        'Check auxiliary ventilation ducting for rips, disconnection, or crushed sections.',
        'Wear a calibrated multi-gas monitor; treat any alarm as an immediate withdrawal trigger.',
        'Never block ventilation curtains or alter airflow controls without authorization.'
      ]
    },
    {
      num: '04',
      title: 'Heavy Machinery & Mobile Equipment',
      badge: 'TRAFFIC CONTROL',
      summary: 'LHD loaders, shuttle cars, and haul trucks have massive blind zones and limited stopping distances in narrow headings or haul roads.',
      points: [
        'Make positive eye contact AND two-way radio confirmation before entering a vehicle zone.',
        'Stay out of haul truck blind zones (front, rear, and right-side blind sectors).',
        'Use wheel chocks and isolate energy before performing maintenance.'
      ]
    },
    {
      num: '05',
      title: 'Electrical Hazards',
      badge: 'HIGH VOLTAGE',
      summary: 'Wet floors, conductive rock walls, and mobile trailing cables create severe shock and arc-flash risks underground.',
      points: [
        'Inspect trailing cables visually before shift; never pull equipment by its cable.',
        'Keep high-voltage cables hung on insulated hooks off wet walkways.',
        'Apply Lockout/Tagout (LOTO) and test-before-touch via qualified electricians only.'
      ]
    },
    {
      num: '06',
      title: 'Mining PPE Requirements',
      badge: 'PERSONAL PROTECTION',
      summary: 'Underground and surface mining require rugged PPE suited to falling objects, dust, noise, and low-light environments.',
      points: [
        'Hard hat with chin strap and charged cap lamp.',
        'Metatarsal/steel-toe boots, impact safety glasses, and cut-resistant gloves.',
        'Hearing protection, dust/particulate respirator, high-vis strips, and self-rescuer (SCSR) where required.'
      ]
    },
    {
      num: '07',
      title: 'Unsafe Access Areas',
      badge: 'RESTRICTED ZONES',
      summary: 'Abandoned stopes, blasted faces prior to clearance, and open raises may contain toxic gases, unstable ground, or unguarded drops.',
      points: [
        'Obey all "DANGER — DO NOT ENTER" barricades, chains, and red boundary tape.',
        'Never cross a barrier to retrieve tools or take a shortcut.',
        'Verify blast clearance and gas-test logs before re-entering any heading.'
      ]
    },
    {
      num: '08',
      title: 'Emergency Communication & Evacuation',
      badge: 'EMERGENCY READINESS',
      summary: 'Minutes matter underground. Every trainee must know primary and secondary escapeways, refuge chambers, and emergency signals.',
      points: [
        'Know the stench-gas / cap-lamp / radio evacuation alerts for your site.',
        'Don a self-contained self-rescuer (SCSR) immediately if smoke or toxic gas is suspected.',
        'Proceed calmly along marked escapeways to the designated refuge station or surface muster.'
      ]
    }
  ];

  const MINING_SCENARIOS = [
    {
      id: 'mine-sc-1',
      topic: 'Rockfall & Ground Control',
      title: 'Scenario M1: Cracked Brow Beyond Last Roof Bolt',
      prompt: 'While inspecting Heading 4B, you spot fresh flaking rock and a 2-meter section of exposed roof beyond the last installed mesh and rock bolts. Your survey marker dropped just inside that unsupported zone. What is the safest action?',
      options: [
        'Quickly reach in with a shovel to pull the marker back without walking fully under the slab.',
        'Stay strictly under supported ground, barricade the heading entrance, warn nearby workers, and report to the shift supervisor for ground assessment.',
        'Hit the cracked slab with a hammer yourself to see if it sounds solid before continuing.',
        'Ask a co-worker to watch the ceiling while you step past the bolts for 10 seconds.'
      ],
      correctIndex: 1,
      explanation: 'Never enter or reach under unsupported ground past the last row of bolts—even briefly. Barricade the zone, alert nearby personnel, and let authorized ground-control specialists assess and scale/bolt it safely.'
    },
    {
      id: 'mine-sc-2',
      topic: 'Ventilation & Gas Hazard',
      title: 'Scenario M2: Torn Ducting & Multi-Gas Alarm',
      prompt: 'During tramming prep, you notice the overhead auxiliary ventilation bag has pulled apart at a joint 15 m behind you, and your personal gas monitor begins sounding a CO warning alarm (35 ppm rising). What should you do?',
      options: [
        'Hold your breath, tape the ventilation duct quickly, and keep working until the alarm resets.',
        'Turn off the gas monitor alarm so it does not distract the loader operator.',
        'Withdraw immediately to fresh intake air/supported ventilation, notify control/supervisor via radio, and prevent others from entering until air quality is restored.',
        'Wait 5 minutes at the face to see if the diesel fumes clear on their own.'
      ],
      correctIndex: 2,
      explanation: 'A CO or gas alarm combined with damaged ventilation indicates hazardous atmospheric buildup. Withdraw immediately to fresh air, warn others, and report to mine control—never ignore or silence gas alarms.'
    },
    {
      id: 'mine-sc-3',
      topic: 'Heavy Machinery & Blind Zones',
      title: 'Scenario M3: Passing an Active LHD Loader',
      prompt: 'You need to walk past an active Load-Haul-Dump (LHD) machine idling near an intersection in a poorly lit drift. How must you proceed?',
      options: [
        'Walk briskly behind the rear counterweight since the operator is looking forward.',
        'Stop at a safe refuge/clearance point, signal with your cap lamp, wait for positive radio/eye-contact confirmation that the bucket is lowered and brakes are set before passing.',
        'Walk along the right fender close to the rib wall so you do not interrupt production.',
        'Tap the machine tire twice so the operator hears you nearby.'
      ],
      correctIndex: 1,
      explanation: 'Operators cannot hear taps over diesel engines and have large blind zones (as shown in NIOSH haulage diagrams). Always establish positive two-way communication and wait for confirmation that equipment is immobilized before approaching.'
    },
    {
      id: 'mine-sc-4',
      topic: 'Electrical & Water Hazard',
      title: 'Scenario M4: Trailing Cable in Standing Water',
      prompt: 'A high-voltage pump trailing cable has dropped from its insulated wall hook into a deep drainage puddle and shows a torn outer sheath. What is the right action?',
      options: [
        'Put on leather gloves and lift the cable back onto the hook yourself.',
        'Step carefully over the puddle and report it at the end of the shift.',
        'Keep clear of the puddle and cable, cordon off the walkway, warn others, and call an authorized mine electrician to isolate power (LOTO) and inspect/repair.',
        'Cover the torn sheath with dry electrical tape while power remains connected.'
      ],
      correctIndex: 2,
      explanation: 'Water lowers electrical resistance and creates a potentially fatal ground/step-potential hazard around damaged insulation. Isolate the area, warn others, and allow only authorized electrical personnel following LOTO to de-energize and handle it.'
    }
  ];

  const MANUFACTURING_TOPICS = [
    {
      num: '01',
      title: 'Machine Guarding',
      badge: 'PHYSICAL BARRIERS',
      summary: 'Fixed guards, interlocked access doors, and optical light curtains keep hands and clothing away from cutting tools, belts, and presses.',
      points: [
        'Never bypass, tape, or defeat safety interlocks for faster setup or cleaning.',
        'Verify guards are securely fastened before pressing cycle-start.',
        'Report missing, cracked, or loose guarding immediately.'
      ]
    },
    {
      num: '02',
      title: 'Moving Machinery & Lockout/Tagout',
      badge: 'ROTATING & NIP POINTS',
      summary: 'Lathes, milling spindles, conveyors, and rollers create severe entanglement, crush, and pinch-point hazards.',
      points: [
        'Tie back long hair, remove rings/watches, and avoid loose sleeves or gloves near exposed rotating spindles.',
        'Never clear a conveyor or press jam while the machine is energized—apply full Lockout/Tagout (LOTO).',
        'Verify zero-energy state (try-start test) after isolating power.'
      ]
    },
    {
      num: '03',
      title: 'Electrical Safety',
      badge: 'PANEL & TOOL INTEGRITY',
      summary: 'Distribution panels, CNC cabinets, and handheld grinders pose shock and arc-flash risks if damaged or obstructed.',
      points: [
        'Keep at least 1 meter (or site-mandated clearance) clear in front of all electrical breaker panels.',
        'Inspect power cords for cuts or missing ground pins; use GFCI/RCD protection in damp areas.',
        'Leave cabinet repairs strictly to qualified electrical technicians.'
      ]
    },
    {
      num: '04',
      title: 'Fire Prevention & Hot Work',
      badge: 'IGNITION CONTROL',
      summary: 'Welding, torch cutting, and grinding generate sparks that can ignite hydraulic mist, cardboard, solvents, or combustible dust.',
      points: [
        'Obtain a Hot Work Permit and clear combustibles within the designated spark radius.',
        'Use welding curtains/blankets and maintain a dedicated fire watch during and after hot work.',
        'Store flammable liquids inside grounded, self-closing safety cabinets.'
      ]
    },
    {
      num: '05',
      title: 'Chemical Safety & SDS',
      badge: 'HAZARDOUS SUBSTANCES',
      summary: 'Cutting fluids, degreasers, acids, and industrial coatings require proper labeling, ventilation, and emergency wash access.',
      points: [
        'Review the Safety Data Sheet (SDS) and GHS hazard pictograms before handling any chemical.',
        'Store drums on spill containment bunds and separate incompatible chemicals (e.g., acids vs oxidizers).',
        'Keep emergency eyewash stations and safety showers unobstructed and flushed weekly.'
      ]
    },
    {
      num: '06',
      title: 'Material Handling & Storage',
      badge: 'LIFTING & FORKLIFTS',
      summary: 'Forklifts, overhead cranes, and pallet racking move heavy loads that can tip or strike pedestrians in busy bays.',
      points: [
        'Walk inside marked pedestrian aisles and stop at blind corners.',
        'Never walk or stand beneath a suspended crane load or raised forklift tines.',
        'Stack pallets evenly within rack load limits without overhanging aisles.'
      ]
    },
    {
      num: '07',
      title: 'Spills & Housekeeping',
      badge: 'SLIP & TRIP CONTROL',
      summary: 'Coolant leaks, hydraulic oil drips, metal swarf, and trailing air hoses cause frequent shop-floor falls and injuries.',
      points: [
        'Barricade oil/coolant spills immediately using warning cones and apply absorbent spill-kit pads.',
        'Keep emergency exit routes and extinguisher stations completely unobstructed.',
        'Use brushes or vacuums—never bare hands or compressed air—to clear sharp metal chips.'
      ]
    },
    {
      num: '08',
      title: 'Emergency Procedures',
      badge: 'RAPID ISOLATION',
      summary: 'Operators must know every Emergency Stop (E-stop) location, alarm tone, and evacuation route in their manufacturing bay.',
      points: [
        'Test and verify E-stop buttons are visible, red-on-yellow, and unobstructed.',
        'Know how to shut down your workcell safely if an alarm sounds without delaying evacuation.',
        'Proceed directly to your assigned exterior muster point for supervisor headcount.'
      ]
    }
  ];

  const MANUFACTURING_SCENARIOS = [
    {
      id: 'mfg-sc-1',
      topic: 'Machine Guarding & LOTO',
      title: 'Scenario F1: Jammed Conveyor Under Interlocked Guard',
      prompt: 'A heavy metal bracket jams inside an automated conveyor transfer zone. A technician suggests using a spare actuator key to bypass the safety door interlock so you can nudge the bracket free without waiting for full shutdown. What should you do?',
      options: [
        'Use the spare key briefly while keeping one hand near the E-stop button.',
        'Refuse to bypass the interlock; press stop, apply personal Lockout/Tagout (LOTO) to isolate all energy sources, verify zero motion, and then clear the jam with a tool.',
        'Reach around the guard gap using long pliers while the conveyor motor idles.',
        'Ask the line operator to hold the E-stop button down while you reach inside.'
      ],
      correctIndex: 1,
      explanation: 'Never defeat a machine guard interlock or rely solely on an E-stop button (which is a control circuit, not an energy isolation device). Always perform full Lockout/Tagout and verify zero energy before reaching into a machine hazard zone.'
    },
    {
      id: 'mfg-sc-2',
      topic: 'Fire Prevention & Hot Work',
      title: 'Scenario F2: Angle Grinding Near Solvent Drums',
      prompt: 'You are asked to grind weld burrs on a steel frame located 2 meters away from two open-bung paint thinner drums and cardboard packaging. What is required first?',
      options: [
        'Angle the grinder downward so sparks hit the concrete floor instead of the drums.',
        'Keep a cup of water nearby and grind in short bursts.',
        'Halt hot work, relocate combustibles/solvents out of the spark zone (or shield per Hot Work Permit rules), verify extinguisher readiness, and follow site hot-work clearance.',
        'Put on a dust mask and proceed quickly before supervisors inspect.'
      ],
      correctIndex: 2,
      explanation: 'Grinding sparks can travel up to 10 meters and ignite solvent vapors instantly. Hot work must never start until flammable containers and combustibles are removed or isolated under an approved Hot Work Permit.'
    },
    {
      id: 'mfg-sc-3',
      topic: 'Rotating Machinery & PPE',
      title: 'Scenario F3: Operating a Manual Turret Lathe',
      prompt: 'Before starting a manual metal lathe to polish a rotating shaft, a trainee puts on thick, loose-fitting cotton work gloves to keep hands clean. Why is this dangerous?',
      options: [
        'Cotton gloves reduce grip slightly on the chuck wrench.',
        'Gloves can catch on the spinning shaft or chuck jaws and violently pull the operator’s hand and arm into the rotating machine.',
        'Cotton gloves stain easily from cutting coolant.',
        'It is safe as long as the spindle speed is below 600 RPM.'
      ],
      correctIndex: 1,
      explanation: 'Rotating spindles, drills, and lathes present severe entanglement hazards. Loose clothing, rings, watches, and gloves must NOT be worn near exposed rotating parts—use bare hands (or site-approved machine-safe handling tools) and stay clear of spinning components.'
    },
    {
      id: 'mfg-sc-4',
      topic: 'Electrical & Storage Safety',
      title: 'Scenario F4: Blocked Electrical Panel & Frayed Cord',
      prompt: 'You notice two stacked pallets blocking the main 415V machine-shop breaker panel and a portable drill cord with cracked insulation exposing copper wire. What is the best response?',
      options: [
        'Plug the drill into a different outlet and move the pallets next week.',
        'Tag the drill out of service immediately so no one uses it, clear the pallets to restore full panel clearance, and report both findings to maintenance/supervision.',
        'Wrap masking tape around the drill cord and leave one pallet beside the panel.',
        'Test the drill briefly to confirm it still runs before logging a repair ticket.'
      ],
      correctIndex: 1,
      explanation: 'Electrical panels must stay unobstructed for rapid emergency shutoff, and damaged cords must be immediately tagged out of service—never patched with masking tape or kept in use.'
    }
  ];

  const PPE_CATALOG = [
    {
      id: 'helmet',
      name: 'Safety Helmet (Hard Hat)',
      standard: 'EN 397 / ANSI Z89.1',
      purpose: 'Protects the cranium from falling objects, low overhead beams, rock fragments, and minor lateral impacts.',
      hazards: 'Falling tools, rock slabs, low mine roofs, overhead cranes, and electrical contact (Class E rated helmets).',
      context: 'Mandatory in active underground mines, construction zones, crane bays, and racking aisles.',
      fitNotes: 'Adjust inner ratchet suspension for a snug fit; use a 3-point chin strap in mines or elevated work; replace immediately after any significant impact or UV cracking.'
    },
    {
      id: 'goggles',
      name: 'Safety Goggles & Eye Protection',
      standard: 'EN 166 / ANSI Z87.1',
      purpose: 'Shields eyes against high-velocity chips, grinding sparks, mineral dust, and chemical liquid splashes.',
      hazards: 'Flying metal swarf, silica/rock dust, pressurized coolant spray, and corrosive chemical splashes.',
      context: 'Machining, grinding, rock drilling, chemical decanting, and underground scaling.',
      fitNotes: 'Use sealed indirect-vent goggles for chemical splashes or heavy dust; ensure anti-fog coating and side shields fit cleanly over prescription glasses if needed.'
    },
    {
      id: 'gloves',
      name: 'Task-Specific Safety Gloves',
      standard: 'EN 388 / EN 374 / ASTM D120',
      purpose: 'Protects hands from cuts, abrasion, crushing pinch points, chemical burns, or electrical shock.',
      hazards: 'Sharp sheet metal, rough rock handling, solvents/acids, hot surfaces, or energized electrical testing.',
      context: 'Material handling, chemical handling, electrical isolation (insulated rubber + leather protectors).',
      fitNotes: 'CRITICAL: Never wear gloves near exposed rotating spindles (lathes, drill presses) where entanglement can occur. Match chemical glove material to the SDS.'
    },
    {
      id: 'footwear',
      name: 'Safety Footwear (Boots)',
      standard: 'EN ISO 20345 (S3) / ASTM F2413',
      purpose: 'Prevents crush injuries to toes, sole punctures from nails/scrap, slips on oily or wet floors, and electrical hazards.',
      hazards: 'Dropped heavy parts, sharp debris underfoot, slick coolant/water floors, and mining rock rubble.',
      context: 'All manufacturing shop floors, warehouse bays, surface plants, and underground mines.',
      fitNotes: 'Check slip-resistant outsole tread depth; choose metatarsal guards for mining/foundry work and composite non-conductive toes where electrical risk exists.'
    },
    {
      id: 'vest',
      name: 'High-Visibility Vest / Garment',
      standard: 'EN ISO 20471 / ANSI/ISEA 107',
      purpose: 'Maximizes visual contrast so mobile equipment and forklift operators detect workers early in dim or busy areas.',
      hazards: 'Struck-by collisions with mining haul trucks, LHD loaders, forklifts, and yard transport.',
      context: 'Underground drifts, open-pit haulage roads, warehouse forklift aisles, and loading docks.',
      fitNotes: 'Use breakaway vests near moving conveyors/machinery; replace garments when fluorescent fabric fades or retro-reflective tape peels.'
    },
    {
      id: 'respirator',
      name: 'Respiratory Protection',
      standard: 'NIOSH N95/P100 / EN 149 FFP2-FFP3',
      purpose: 'Filters hazardous airborne particulates, silica dust, welding fumes, or organic vapors before inhalation.',
      hazards: 'Respirable crystalline silica, metal welding fumes, solvent vapors, and mist aerosols.',
      context: 'Rock drilling, dry grinding, welding, spray painting, and chemical spill cleanups.',
      fitNotes: 'Requires quantitative/qualitative fit testing and a clean-shaven face seal. Air-purifying respirators NEVER protect in oxygen-deficient (<19.5%) or IDLH atmospheres.'
    },
    {
      id: 'hearing',
      name: 'Hearing Protection (Plugs / Muffs)',
      standard: 'EN 352 / ANSI S3.19 (NRR/SNR)',
      purpose: 'Reduces impulse and continuous noise exposure above 85 dBA to prevent permanent noise-induced hearing loss.',
      hazards: 'Pneumatic rock drills, metal stamping presses, air grinders, crushers, and high-pressure air nozzles.',
      context: 'High-decibel mining headings, press shops, and fabrication bays.',
      fitNotes: 'Roll foam plugs properly before deep ear-canal insertion; combine plugs + earmuffs (dual protection) in extreme impulse noise zones while preserving alarm audibility.'
    },
    {
      id: 'harness',
      name: 'Full-Body Safety Harness',
      standard: 'EN 361 / ANSI Z359.11',
      purpose: 'Distributes fall-arrest forces safely across thighs, pelvis, and shoulders if a worker slips at height.',
      hazards: 'Falls from elevated platforms, crane gantries, open mine raises, shaft collars, or unprotected roofs (>1.8 m).',
      context: 'Work at height without full permanent guardrails, overhead gantry servicing, and shaft inspection.',
      fitNotes: 'Inspect webbing for cuts, chemical burns, or frayed stitching before every use; verify rated anchor points (>= 22 kN) and ensure a rescue plan for suspension trauma.'
    }
  ];

  const PPE_SCENARIOS = [
    {
      id: 'ppe-sc-1',
      title: 'PPE Challenge 1: Underground Rock Drilling & Scaling',
      description: 'You are assigned to assist near an active pneumatic rock drill in a noisy, dusty underground heading with overhead bolt support and passing mobile equipment.',
      required: ['helmet', 'goggles', 'gloves', 'footwear', 'vest', 'respirator', 'hearing'],
      unsafe: [],
      explanation: 'Underground drilling combines overhead rock risk (helmet + chin strap), flying fragments/dust (sealed goggles + particulate respirator), loud pneumatic noise (hearing protection), sharp rock handling (gloves), crush/slip risk (safety boots), and vehicle visibility (high-vis vest). A fall harness is not required on flat supported tunnel floors.'
    },
    {
      id: 'ppe-sc-2',
      title: 'PPE Challenge 2: Operating an Unenclosed Manual Drill Press',
      description: 'You are drilling 10 mm holes in steel brackets at a stationary shop-floor drill press where the spindle rotates openly in front of the operator.',
      required: ['goggles', 'footwear', 'hearing'],
      unsafe: ['gloves'],
      explanation: 'Eye protection against flying chips, sturdy safety footwear, and hearing protection are vital—but GLOVES MUST NOT BE WORN near exposed rotating drill spindles because a glove can snag and pull fingers into the spinning chuck!'
    },
    {
      id: 'ppe-sc-3',
      title: 'PPE Challenge 3: Transferring Corrosive Acid Degreaser',
      description: 'You need to pump corrosive liquid degreaser from a 200 L drum into a parts-cleaning tank inside a ventilated chemical bay.',
      required: ['goggles', 'gloves', 'footwear'],
      unsafe: [],
      explanation: 'Splash-proof chemical goggles, SDS-specified chemical-resistant gloves, and chemical-resistant safety footwear (plus apron/face shield per site SOP) protect against splashes. Always check the SDS for ventilation/respirator triggers.'
    },
    {
      id: 'ppe-sc-4',
      title: 'PPE Challenge 4: Inspecting Elevated Conveyor Walkway (4 m High)',
      description: 'You must step outside permanent guardrails onto a structural steel beam 4 meters above the workshop floor to inspect a conveyor tensioner.',
      required: ['helmet', 'goggles', 'footwear', 'harness'],
      unsafe: [],
      explanation: 'Any work outside guardrails at height requires a properly fitted full-body safety harness tied off to an approved overhead anchor point, alongside a chin-strapped safety helmet, eye protection, and slip-resistant safety boots.'
    },
    {
      id: 'ppe-sc-5',
      title: 'PPE Challenge 5: Flagging Near Open-Pit Haulage Road',
      description: 'You are assisting as a spotter near an active open-pit haulage intersection where large haul trucks operate in dusty conditions.',
      required: ['helmet', 'goggles', 'footwear', 'vest', 'respirator', 'hearing'],
      unsafe: [],
      explanation: 'High-visibility garments are essential around heavy haulage vehicles, paired with hard hat, dust-sealing goggles, particulate respirator for haul-road dust, hearing protection, and steel-toe boots—while strictly maintaining radio clearance outside blind zones.'
    }
  ];

  const HAZARD_SCENARIOS = [
    {
      id: 'haz-rockfall',
      sector: 'Mining',
      category: 'Potential Rockfall',
      severity: 'CRITICAL',
      title: 'H1: Delaminating Roof Slab in Heading 2',
      situation: 'Fresh grey fractures and small falling pebbles appear near a timber set at an active underground intersection.',
      options: [
        'Continue hauling ore through the intersection and report it at shift handover.',
        'Stop entry immediately, install temporary warning barricade/tape from supported ground, warn nearby workers, and report to the supervisor/geotechnical engineer.',
        'Stand beneath the slab with a long pipe to knock loose pieces down.',
        'Drive the LHD bucket up against the ceiling to hold the slab in place.'
      ],
      correctIndex: 1,
      explanation: 'Never work under or prop unstable ground with unapproved equipment. Barricade from a safe zone, warn everyone, and escalate for qualified scaling/bolting.'
    },
    {
      id: 'haz-ventilation',
      sector: 'Mining',
      category: 'Poor Ventilation Warning',
      severity: 'HIGH',
      title: 'H2: Crushed Vent Duct & Stagnant Air',
      situation: 'A mining loader snagged an overhead ventilation duct, cutting airflow to the working face where diesel equipment was running 10 minutes ago.',
      options: [
        'Walk to the face to inspect how bad the fumes smell before deciding.',
        'Hold others back, evacuate to fresh intake air, report the ventilation loss, and re-enter only after airflow and gas tests are verified safe.',
        'Turn on an extra cap lamp and work without diesel machines.',
        'Leave a handwritten note on the duct and continue drilling.'
      ],
      correctIndex: 1,
      explanation: 'Carbon monoxide is colorless and odorless—you cannot detect unsafe air by smell. Withdraw to fresh air and wait for ventilation repair and gas clearance.'
    },
    {
      id: 'haz-vehicle',
      sector: 'Mining',
      category: 'Heavy Vehicle Movement',
      severity: 'CRITICAL',
      title: 'H3: Reversing Haul Truck Without Spotter',
      situation: 'A 40-ton haul truck begins reversing toward a loading bay where a trainee is walking along the right side blind zone.',
      options: [
        'Run behind the truck quickly to cross before it reaches the bay.',
        'Immediately halt outside the vehicle envelope, alert the trainee to step into a protected refuge/clear zone, and hail the truck operator via radio to stop.',
        'Wave at the right-side mirror hoping the driver glances down.',
        'Step up onto the truck ladder to warn the driver while it moves.'
      ],
      correctIndex: 1,
      explanation: 'The right side and rear of a haul truck are primary blind zones. Never approach moving heavy equipment; stop, move personnel clear, and communicate by radio.'
    },
    {
      id: 'haz-access',
      sector: 'Mining',
      category: 'Unsafe Access Areas',
      severity: 'HIGH',
      title: 'H4: Damaged Barrier at Abandoned Stope',
      situation: 'Red "DO NOT ENTER" barrier tape across an unventilated stope drift has fallen onto the floor, leaving an open, unlit passage.',
      options: [
        'Walk 10 meters inside to check whether anyone left tools behind.',
        'Do not cross the threshold; restore a clear physical warning barrier from safe ground and notify mine control/supervision immediately.',
        'Ignore the fallen tape because the shift crew works in the next drift over.',
        'Throw a rock inside to test if the floor is solid.'
      ],
      correctIndex: 1,
      explanation: 'Unventilated old workings can harbor fatal oxygen-deficient pockets or unstable floors. Stay strictly out, re-secure the boundary safely, and alert supervision.'
    },
    {
      id: 'haz-oil-spill',
      sector: 'Manufacturing',
      category: 'Oil Spills',
      severity: 'MEDIUM',
      title: 'H5: Hydraulic Oil Leak Across Main Walkway',
      situation: 'A press hose coupling weeps hydraulic oil, creating a slick 1.5 m sheen across the pedestrian walkway.',
      options: [
        'Place wet-floor cones around the spill, stop/report the leaking machine, apply oil-absorbent pads from the spill kit, and dispose of oily pads properly.',
        'Throw plain sawdust over the spill and leave the press running.',
        'Wipe only the center path with a dry rag so forklifts can still drive through.',
        'Wash the oil down the storm drain using a water hose.'
      ],
      correctIndex: 0,
      explanation: 'Water worsens oil slicks and pollutes drains. Barricade immediately, isolate the leak source, absorb using approved spill kit media, and report.'
    },
    {
      id: 'haz-cable',
      sector: 'Manufacturing',
      category: 'Exposed Electrical Cables',
      severity: 'CRITICAL',
      title: 'H6: Crushed 240V Cable Under Steel Cart',
      situation: 'A heavy steel tool cart rolled over an extension cable, pinching the jacket and exposing bare copper conductors near a damp floor area.',
      options: [
        'Pull the cart off the cable with bare hands and check if it sparks.',
        'Keep people clear, de-energize at the wall breaker/plug only if safe and dry (or call electrical maintenance), tag out the damaged lead, and remove it from service.',
        'Wrap plastic packing tape over the copper and finish the shift.',
        'Step over the cable carefully and remind others to watch their step.'
      ],
      correctIndex: 1,
      explanation: 'Exposed live conductors near moisture pose immediate electrocution danger. Isolate power safely, keep personnel clear, and tag out the cable permanently for repair/disposal.'
    },
    {
      id: 'haz-guard',
      sector: 'Manufacturing',
      category: 'Unguarded Machinery',
      severity: 'CRITICAL',
      title: 'H7: Exposed Belt Drive on Compressor',
      situation: 'A maintenance cover protecting the V-belt and pulley drive on a shop air compressor is sitting unbolted on the floor while the motor cycles automatically.',
      options: [
        'Leave it open so the motor runs cooler during summer.',
        'Isolate and lock out the compressor power source immediately, reinstall and fasten the fixed guard before restarting, and report the missing fasteners.',
        'Paint a yellow stripe on the floor 30 cm away instead of putting the cover back.',
        'Reattach the cover with one hand while the pulley is spinning.'
      ],
      correctIndex: 1,
      explanation: 'An unguarded V-belt pinch point can sever fingers instantly, especially on auto-start compressors. Lock out power first, then securely restore the fixed guard.'
    },
    {
      id: 'haz-storage',
      sector: 'Manufacturing',
      category: 'Unsafe Material Storage',
      severity: 'HIGH',
      title: 'H8: Leaning Pallet Stack Blocking Exit',
      situation: 'Unstrapped steel housings are stacked four pallets high, tilting toward the forklift aisle and partially blocking a marked fire exit door.',
      options: [
        'Lean a wooden plank against the stack to brace it temporarily.',
        'Barricade the tilt radius, keep pedestrians clear, notify logistics/forklift lead to safely destack and relocate away from the fire exit using banded pallets.',
        'Squeeze past the fire exit door to confirm it still opens halfway.',
        'Remove only the top box by climbing the pallet sides.'
      ],
      correctIndex: 1,
      explanation: 'Never climb unstable stacks or leave fire exits obstructed. Cordon off the collapse zone and have qualified material handlers safely destack and clear the exit.'
    },
    {
      id: 'haz-fire',
      sector: 'Manufacturing',
      category: 'Fire Hazards',
      severity: 'HIGH',
      title: 'H9: Oily Rags & Solvent Tin Near Grinding Booth',
      situation: 'An open trash bin overflowing with linseed-oil and solvent-soaked rags sits 1 meter from an active bench grinder throwing hot sparks.',
      options: [
        'Cover the open bin with a cardboard box to block sparks.',
        'Stop grinding immediately, move flammable liquids and oily rags to an approved self-closing oily-waste metal bin and flammable cabinet outside the spark zone.',
        'Spray water lightly over the rags every hour.',
        'Turn the bench grinder slightly toward the wall.'
      ],
      correctIndex: 1,
      explanation: 'Oil-soaked rags can self-heat (spontaneous combustion) and ignite rapidly from sparks. Halt hot work and place oily waste in sealed metal safety cans away from ignition sources.'
    }
  ];

  const EMERGENCY_DRILLS = [
    {
      id: 'emg-fire',
      title: 'Fire Incident Response',
      tag: 'FIRE EMERGENCY',
      photo: PHOTOS.fireExtinguisher,
      summary: 'Learn the calm first actions when smoke or small flames appear in a workshop or industrial bay, while prioritizing evacuation and trained responders.',
      steps: [
        {
          prompt: 'Step 1 (Discovery): You see flames starting inside a waste skip near a fabrication bay. What is your FIRST priority?',
          options: [
            'Search for a bucket of water and try putting it out quietly before anyone panics.',
            'Sound the alarm / activate the nearest fire call point, alert coworkers in the immediate zone, and notify emergency control.',
            'Finish shutting down every computer in the office before raising the alarm.'
          ],
          correctIndex: 1,
          explanation: 'Raising the alarm immediately ensures everyone begins evacuating and trained emergency responders are dispatched without delay.'
        },
        {
          prompt: 'Step 2 (Assessment): When is it acceptable to attempt using a portable fire extinguisher?',
          options: [
            'Only if you are trained on that extinguisher class, the fire is small/incipient, smoke is light, and you have a clear unobstructed exit behind you.',
            'Anytime you want to protect expensive machinery, even if smoke fills the ceiling.',
            'Using water on electrical panels or burning oil if nothing else is nearby.'
          ],
          correctIndex: 0,
          explanation: 'Never fight a spreading fire or trap yourself away from an exit. Follow P.A.S.S. only if trained and safe; otherwise evacuate immediately and close doors behind you.'
        }
      ]
    },
    {
      id: 'emg-electrical',
      title: 'Electrical Accident Response',
      tag: 'SHOCK / ARC FLASH',
      photo: PHOTOS.cncFacility,
      summary: 'Touching a victim who remains connected to a live conductor can electrocute the rescuer too. Isolation and professional medical response come first.',
      steps: [
        {
          prompt: 'Step 1 (Scene Safety): A worker collapses while holding a faulty portable grinder and appears unable to let go. What must you do FIRST?',
          options: [
            'Grab their jacket sleeves immediately and pull them off the tool.',
            'Do NOT touch the person or tool; isolate power at the breaker/wall disconnect or hit the emergency power shutoff, and call site emergency medical responders.',
            'Push the grinder away with a damp wooden broom.'
          ],
          correctIndex: 1,
          explanation: 'Never touch an energized casualty directly or with potentially conductive/damp objects. De-energize the circuit first and summon trained medical responders.'
        },
        {
          prompt: 'Step 2 (After Isolation): Once power is verified OFF and responders are en route, what is the next guiding action?',
          options: [
            'Follow your site emergency plan: check responsiveness/breathing if trained in first aid, keep the person still, treat/monitor for shock or burns until paramedics arrive.',
            'Give the worker cold water to drink and tell them to walk outside.',
            'Plug the grinder into another circuit to see why it tripped.'
          ],
          correctIndex: 0,
          explanation: 'Even after a minor shock, hidden cardiac arrhythmias or internal burns require prompt medical evaluation. Keep the casualty calm and hand over to trained responders.'
        }
      ]
    },
    {
      id: 'emg-chemical',
      title: 'Chemical Spill Response',
      tag: 'HAZMAT / SPLASH',
      photo: PHOTOS.ppeEquipment,
      summary: 'Unknown chemical vapors and corrosive splashes require rapid isolation, proper eyewash/shower use, and reference to the Safety Data Sheet (SDS).',
      steps: [
        {
          prompt: 'Step 1 (Exposure & Area Control): A corrosive cleaner splashes onto a trainee’s forearm and spills onto the floor, releasing sharp fumes. What is the immediate action?',
          options: [
            'Send them straight to the emergency safety shower/eyewash for continuous flushing (15+ minutes per SDS), alert coworkers to evacuate the vapor zone, and summon hazmat/first-aid responders.',
            'Wipe the arm with a dry workshop rag and finish cleaning the floor first.',
            'Neutralize the floor spill with a random alkaline cleaner.'
          ],
          correctIndex: 0,
          explanation: 'Immediate flushing at an emergency shower/eyewash minimizes tissue damage, while clearing the zone prevents inhalation injury until trained hazmat responders consult the SDS.'
        },
        {
          prompt: 'Step 2 (Spill Containment): Who should clean up a large or unknown hazardous chemical spill?',
          options: [
            'Any nearby apprentice using normal shop mops.',
            'Trained emergency/hazmat personnel equipped with SDS-specified PPE and containment materials, following the site emergency plan.',
            'Wait until overnight ventilation dries the liquid out.'
          ],
          correctIndex: 1,
          explanation: 'Only personnel trained and equipped for the specific chemical hazard per the SDS and site emergency plan may conduct spill cleanup.'
        }
      ]
    },
    {
      id: 'emg-mining',
      title: 'Mining Emergency Response',
      tag: 'UNDERGROUND / SURFACE MINE',
      photo: PHOTOS.miningTeam,
      summary: 'Underground fires, ventilation failures, or falls of ground demand rapid warning recognition, self-rescuer readiness, and disciplined escapeway movement.',
      steps: [
        {
          prompt: 'Step 1 (Alarm Recognition): Stench gas odorant / emergency radio alert is triggered underground while light haze drifts into your drift. What is your immediate response?',
          options: [
            'Continue heading toward the fire source to inspect what is burning.',
            'Don your Self-Contained Self-Rescuer (SCSR) immediately if smoke/gas is present, alert team members, and move along the designated primary/secondary escapeway toward fresh air or the refuge chamber.',
            'Drive the diesel haul truck out through thick smoke as fast as possible without respiratory protection.'
          ],
          correctIndex: 1,
          explanation: 'Smoke and toxic gases underground spread rapidly. Donning the SCSR immediately and following marked escapeways or refuge station protocols per the mine emergency plan saves lives.'
        },
        {
          prompt: 'Step 2 (Accountability): Once you reach the designated refuge station or surface muster point, what must happen?',
          options: [
            'Check in immediately via mine control radio / surface tag board so rescue coordinators know every worker’s exact status and location.',
            'Go home quietly without signing out because the shift ended.',
            'Re-enter the tunnel with a coworker to check on equipment.'
          ],
          correctIndex: 0,
          explanation: 'Accountability prevents rescue teams from risking their lives searching for workers who are already safe. Never re-enter until mine emergency command issues an official All-Clear.'
        }
      ]
    },
    {
      id: 'emg-evacuation',
      title: 'Workplace Evacuation',
      tag: 'SITE MUSTER & HEADCOUNT',
      photo: PHOTOS.cncFacility,
      summary: 'Site-wide evacuation alarms require orderly shutdown if immediate and safe, rapid exit along marked routes, and strict muster-point roll call.',
      steps: [
        {
          prompt: 'Step 1 (Alarm Sounds): The continuous site evacuation siren sounds while you are running a CNC machine. What should you do?',
          options: [
            'Hit stop / leave machine in a safe state only if immediate (one-second action), leave personal bags behind, use the nearest illuminated exit route (never elevators), and assist visitors calmly.',
            'Pack up your toolbox and wait 10 minutes for the CNC cycle to finish.',
            'Take the freight elevator to reach the ground floor faster.'
          ],
          correctIndex: 0,
          explanation: 'Evacuate promptly via marked stairways/exits without delaying to gather belongings or using elevators.'
        },
        {
          prompt: 'Step 2 (Muster Point): At the exterior assembly muster point, a supervisor has not finished headcount yet, and you realize you left your keys inside. What do you do?',
          options: [
            'Wait at the designated muster point, complete roll call with the fire warden/supervisor, and NEVER re-enter the building until authorized responders declare it safe.',
            'Run back inside quickly for 30 seconds before anyone notices.',
            'Walk to your parked car and drive away without telling the warden.'
          ],
          correctIndex: 0,
          explanation: 'Always remain at the muster point for headcount and wait for official All-Clear authorization from site emergency coordinators.'
        }
      ]
    }
  ];

  /**
   * 24-question Final Safety Assessment bank.
   * Correct answer positions (correctIndex) are deliberately balanced:
   * 0 (A): 6 questions | 1 (B): 6 questions | 2 (C): 6 questions | 3 (D): 6 questions
   */
  const ASSESSMENT_QUESTIONS = [
    {
      id: 'q1',
      category: 'Mining Safety',
      question: 'When working underground, where should a miner stand while inspecting or scaling loose rock from the roof?',
      options: [
        'Underneath the last row of installed rock bolts/supported ground, using an approved scaling bar',
        'Directly underneath the loose rock so the bar reaches straight upward',
        'On top of an idling LHD bucket to gain extra height',
        'Two meters ahead of the last installed support row for a clearer view'
      ],
      correctIndex: 0,
      explanation: 'Always work strictly from beneath supported ground (behind the last row of bolts) using an approved scaling bar at a safe angle.'
    },
    {
      id: 'q2',
      category: 'Mining Safety',
      question: 'What is the minimum safe oxygen concentration generally required for normal breathing without supplied-air equipment in underground workplaces?',
      options: [
        '12.5% O2',
        '19.5% O2',
        '15.0% O2',
        '17.0% O2'
      ],
      correctIndex: 1,
      explanation: 'Atmospheres below 19.5% oxygen are classified as oxygen-deficient and require immediate withdrawal or specialized supplied-air equipment.'
    },
    {
      id: 'q3',
      category: 'Mining Safety',
      question: 'Before walking past an operating mining haul truck or LHD in a narrow drift, what is the required precaution?',
      options: [
        'Walk along the right fender quickly without distracting the driver',
        'Tap the rear tire twice so the operator knows you are behind them',
        'Establish positive eye contact and two-way radio confirmation that the machine is stopped and brakes are set',
        'Walk behind the counterweight only when the backup horn stops'
      ],
      correctIndex: 2,
      explanation: 'Large haulage vehicles have severe blind spots. Positive radio/eye-contact confirmation that the machine is immobilized is mandatory before entering its path.'
    },
    {
      id: 'q4',
      category: 'Mining Safety',
      question: 'If an underground mine stench-gas or emergency evacuation signal is activated and smoke appears in your drift, what should you do first?',
      options: [
        'Finish loading the last ore bucket before exiting',
        'Walk toward the smoke to confirm whether it is a minor fault',
        'Wait inside a side stub until the ventilation fan clears the smoke',
        'Don your self-contained self-rescuer (SCSR) immediately and move via the marked escapeway or to a refuge station'
      ],
      correctIndex: 3,
      explanation: 'Rapidly donning an SCSR and moving along designated escapeways or to a refuge chamber protects against toxic smoke and CO during underground fires.'
    },
    {
      id: 'q5',
      category: 'Mining Safety',
      question: 'What does red "DO NOT ENTER" tape or a barricade across an unventilated mine heading indicate?',
      options: [
        'Restricted hazard area (unsafe ground, gas, or drop)—do not cross under any circumstances without formal authorization',
        'Shortcut path reserved exclusively for supervisors',
        'Temporary equipment parking area',
        'Safe zone where respirators are optional'
      ],
      correctIndex: 0,
      explanation: 'Barricaded or taped-off headings signal severe unmitigated hazards such as unsupported roof or toxic gas; never cross a safety barrier.'
    },
    {
      id: 'q6',
      category: 'Manufacturing Safety',
      question: 'What is the ONLY safe method before reaching inside an interlocked machine guard to clear a jammed workpiece?',
      options: [
        'Have a partner hold the Emergency Stop button while you reach in',
        'Apply full Lockout/Tagout (LOTO) energy isolation, verify zero energy/motion, and use appropriate clearing tools',
        'Use a spare interlock actuator key so you do not lose production time',
        'Switch the machine speed selector to "Jog" mode'
      ],
      correctIndex: 1,
      explanation: 'Emergency stops and interlocks do not guarantee isolation of stored electrical, pneumatic, or hydraulic energy. Full LOTO and zero-energy verification are required.'
    },
    {
      id: 'q7',
      category: 'Manufacturing Safety',
      question: 'Why must operators avoid wearing loose sleeves, rings, watches, or gloves around exposed rotating lathe or drill-press spindles?',
      options: [
        'Coolant fluid reacts chemically with cotton gloves',
        'Metal shavings look less visible on fabric sleeves',
        'Rotating spindles can snag fabric or gloves and pull hands/arms violently into the machine',
        'Gloves reduce motor torque efficiency'
      ],
      correctIndex: 2,
      explanation: 'Entanglement with high-torque rotating shafts is a critical workshop hazard; keep hair tied back, jewelry off, and hands free of gloves near exposed spindles.'
    },
    {
      id: 'q8',
      category: 'Manufacturing Safety',
      question: 'Which housekeeping practice is safest for clearing sharp metal chips (swarf) off a milling machine table?',
      options: [
        'Blowing the chips across the shop with high-pressure compressed air',
        'Wiping the table rapidly with bare hands',
        'Leaving swarf piled around the foot pedal until the end of the week',
        'Using a chip brush, rake, or industrial vacuum after the spindle has completely stopped'
      ],
      correctIndex: 3,
      explanation: 'Compressed air propels razor-sharp chips into eyes/skin, and bare hands risk deep cuts. Always stop the spindle and use a brush or vacuum.'
    },
    {
      id: 'q9',
      category: 'Manufacturing Safety',
      question: 'Why must the space directly in front of electrical distribution breaker panels remain completely unobstructed?',
      options: [
        'So personnel have immediate, safe access for emergency power shutoff and safe arc-flash working clearance',
        'To provide room for storing spare oil drums',
        'To improve fluorescent overhead lighting reflection',
        'So forklifts can turn around inside the electrical room'
      ],
      correctIndex: 0,
      explanation: 'Unobstructed clearance allows rapid emergency isolation during electrical faults or fires and maintains safe space for authorized technicians.'
    },
    {
      id: 'q10',
      category: 'Manufacturing Safety',
      question: 'Where should Safety Data Sheets (SDS) and chemical hazard information be verified before decanting an industrial solvent?',
      options: [
        'By asking whoever used the chemical last month from memory',
        'From the current SDS and GHS container label provided at the facility',
        'Only after someone develops skin irritation',
        'By smelling the open drum to estimate vapor strength'
      ],
      correctIndex: 1,
      explanation: 'Always consult the official Safety Data Sheet (SDS) and GHS label for required PPE, ventilation, compatibility, and emergency first aid before handling chemicals.'
    },
    {
      id: 'q11',
      category: 'PPE Selection',
      question: 'Which eye protection provides the strongest barrier against pressurized chemical liquid splashes and fine silica dust?',
      options: [
        'Standard prescription reading glasses',
        'Open-frame sunglasses',
        'Sealed indirect-vent chemical splash / dust goggles rated to EN 166 / ANSI Z87.1',
        'Mesh face visor worn without eyewear'
      ],
      correctIndex: 2,
      explanation: 'Indirect-vent sealed goggles prevent liquids and suspended dust from bypassing around the edges of open glasses.'
    },
    {
      id: 'q12',
      category: 'PPE Selection',
      question: 'What critical limitation applies to standard filtering (air-purifying) particulate or cartridge respirators such as N95/P100 masks?',
      options: [
        'They work safely inside oxygen-deficient tanks if you double-strap them',
        'They supply oxygen automatically when ambient oxygen drops below 16%',
        'They require no face-seal check if worn over a thick beard',
        'They do NOT supply oxygen and must NEVER be used in oxygen-deficient (<19.5%) or IDLH atmospheres'
      ],
      correctIndex: 3,
      explanation: 'Air-purifying respirators only filter contaminants from surrounding air—they cannot sustain life where oxygen is depleted or concentrations are IDLH.'
    },
    {
      id: 'q13',
      category: 'PPE Selection',
      question: 'When should a hard hat (safety helmet) be removed from service and replaced?',
      options: [
        'Immediately after any significant impact, visible shell crack, brittle chalking, or expiry of manufacturer service life',
        'Only when the color fades completely white',
        'Every 15 years regardless of impact history',
        'Never, unless the chin strap detaches'
      ],
      correctIndex: 0,
      explanation: 'An impacted helmet can suffer invisible micro-fractures or degraded shock-absorbing suspension and must be replaced immediately.'
    },
    {
      id: 'q14',
      category: 'PPE Selection',
      question: 'Who is responsible for determining the exact PPE required for a non-routine industrial task?',
      options: [
        'A general smartphone object detector alone',
        'The task-specific workplace risk assessment and approved site safety procedures',
        'Whichever gloves happen to be closest to the tool crib',
        'Only the trainee working on the shift'
      ],
      correctIndex: 1,
      explanation: 'PPE selection must always be grounded in the formal task risk assessment and site requirements—never guesswork or unvalidated software.'
    },
    {
      id: 'q15',
      category: 'PPE Selection',
      question: 'When working outside guardrails at height (e.g., 4 m above a factory floor) using a full-body safety harness, what else is essential alongside inspecting webbing?',
      options: [
        'Tying the lanyard around a nearby copper air pipe',
        'Using the longest possible slack lanyard without shock absorption',
        'Attaching to a rated overhead anchor point and having a rescue plan to prevent suspension trauma',
        'Clipping the lanyard hook onto your own tool belt loop'
      ],
      correctIndex: 2,
      explanation: 'A fall-arrest harness requires an approved rated anchor point and an immediate rescue plan because hanging motionless in a harness can cause suspension trauma.'
    },
    {
      id: 'q16',
      category: 'Hazard Identification',
      question: 'During a workshop walkaround, you spot hydraulic oil pooling across a marked pedestrian walkway. What is the correct immediate sequence?',
      options: [
        'Hose it down the nearest floor drain with hot water',
        'Ignore it unless someone slips',
        'Sprinkle dry cement without warning signs and walk away',
        'Set up warning cones/barricades, report the leak source, and clean using absorbent spill-kit materials'
      ],
      correctIndex: 3,
      explanation: 'Barricading prevents immediate slips while isolating the hydraulic leak and using absorbent pads cleans the hazard safely without contaminating drains.'
    },
    {
      id: 'q17',
      category: 'Hazard Identification',
      question: 'You find a portable electric grinder whose power cord has crushed insulation showing exposed copper wires. What is the right action?',
      options: [
        'Do not plug it in; tag the tool out of service immediately and report it for qualified repair or disposal',
        'Wrap transparent packing tape over the tear and keep grinding',
        'Wear cotton gloves so your hand does not touch the copper',
        'Use it on dry wood only'
      ],
      correctIndex: 0,
      explanation: 'Damaged electrical leads must be immediately tagged out of service—improvised tape is never an acceptable insulation repair.'
    },
    {
      id: 'q18',
      category: 'Hazard Identification',
      question: 'Why are oily shop rags piled beside an active bench grinder classified as a severe fire hazard?',
      options: [
        'They make the floor slippery near the stool',
        'Grinding sparks can ignite flammable vapors, and certain drying oils can spontaneously self-heat in open piles',
        'They attract metal swarf to the wheel guard',
        'They block overhead daylight'
      ],
      correctIndex: 1,
      explanation: 'Oily rags combine ignition risk from hot sparks with spontaneous combustion potential; store them in sealed metal oily-waste containers away from hot work.'
    },
    {
      id: 'q19',
      category: 'Hazard Identification',
      question: 'If an auxiliary mine ventilation bag tears apart and your personal gas monitor alarms for elevated CO, what does that warn you of?',
      options: [
        'Normal blasting dust clearing safely',
        'A harmless sensor calibration check',
        'Loss of fresh air dilution and potential buildup of toxic gas—requiring immediate evacuation to fresh intake air',
        'Increased humidity that cools the tunnel'
      ],
      correctIndex: 2,
      explanation: 'Broken ventilation plus a gas alarm signals an acute atmospheric hazard; evacuate to fresh intake air immediately and notify control.'
    },
    {
      id: 'q20',
      category: 'Hazard Identification',
      question: 'What is the primary risk when pallets of heavy parts are stacked leaning outward near a marked factory fire exit?',
      options: [
        'Minor inventory counting delays',
        'Increased forklift fuel use',
        'Paint scuffing on the exit frame',
        'Crushing collapse onto pedestrians AND obstruction of a critical emergency escape route'
      ],
      correctIndex: 3,
      explanation: 'Unstable stacks can collapse onto workers while obstructing emergency egress; isolate the zone, destack safely, and keep fire exits 100% clear.'
    },
    {
      id: 'q21',
      category: 'Emergency Response',
      question: 'A colleague receives an electric shock and remains in contact with an energized machine frame. What is your FIRST action?',
      options: [
        'Do not touch the person; isolate/shut off the electrical power source safely and summon emergency responders',
        'Pull the colleague away with both bare hands as fast as possible',
        'Splash water onto the panel to cool the arc',
        'Wait 5 minutes to see if the circuit breaker trips by itself'
      ],
      correctIndex: 0,
      explanation: 'Touching an energized casualty can fatally shock the rescuer. De-energize the power source first (or use trained high-voltage rescue protocols) and call emergency aid.'
    },
    {
      id: 'q22',
      category: 'Emergency Response',
      question: 'What is the correct immediate first action when an acidic chemical splashes into a worker’s eyes or onto skin?',
      options: [
        'Rub the skin dry with a paper towel and apply machine grease',
        'Flush continuously at the emergency eyewash/safety shower for at least 15 minutes (per SDS) while alerting first-aid responders',
        'Wait to drive to an external clinic before rinsing',
        'Apply an arbitrary strong base chemical onto the skin'
      ],
      correctIndex: 1,
      explanation: 'Immediate high-volume water flushing at an eyewash or safety shower dilutes and removes corrosive chemicals before deep tissue injury occurs.'
    },
    {
      id: 'q23',
      category: 'Emergency Response',
      question: 'During a workplace fire evacuation alarm, when is it appropriate to re-enter the building?',
      options: [
        'As soon as the siren stops for 30 seconds',
        'If you forgot your mobile phone or car keys inside a locker',
        'Only after trained emergency authorities / site incident command officially issue the All-Clear at the muster point',
        'Whenever your team decides the smoke looks thin'
      ],
      correctIndex: 2,
      explanation: 'Silencing an alarm does not mean hazards are gone. Remain at your muster point until official All-Clear authorization is given.'
    },
    {
      id: 'q24',
      category: 'Emergency Response',
      question: 'What is the core limitation of this AR Safety educational simulator platform?',
      options: [
        'It only operates in manufacturing scenarios and not mining',
        'It stores assessment records inside the browser session',
        'It uses Three.js graphics for interactive 3D scenes',
        'It is an educational learning aid and does NOT detect real-world hazards or replace site risk assessments, SOPs, supervision, or emergency plans'
      ],
      correctIndex: 3,
      explanation: 'Virtual 3D simulations and general computer vision demos never replace formal workplace risk assessments, approved site procedures, qualified supervision, or emergency plans.'
    }
  ];

  window.FORGESAFE_DATA = {
    PHOTOS,
    PLATFORM_BENEFITS,
    MODULES,
    MINING_TOPICS,
    MINING_SCENARIOS,
    MANUFACTURING_TOPICS,
    MANUFACTURING_SCENARIOS,
    PPE_CATALOG,
    PPE_SCENARIOS,
    HAZARD_SCENARIOS,
    EMERGENCY_DRILLS,
    ASSESSMENT_QUESTIONS,
    PASS_MARK_PERCENT: 75,
    getPhotoAttrs: function () {
      return Object.values(PHOTOS);
    }
  };
})();
