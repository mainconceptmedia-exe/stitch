export interface ShotAtlasEntry {
  id: string;
  category: 'Size' | 'Angle' | 'Movement' | 'Framing' | 'Advanced' | string;
  label: string;
  description: string;
  thumbnail: string;
  sketch_image: string; // Added for UI compatibility
  shot_code: string;
  movement: string;
  technical: {
    movement?: string;
    lens?: string;
    fov?: number;
    height?: number | string;
    intent?: string | string[]; // Added for tag compatibility
  };
  sheet_page?: number;
  position_on_sheet?: number;
}

const SHOT_RAW_DATA = [
  { "id": 1, "title": "Extreme Close-Up (ECU)", "description": "Only one detail fills frame.", "sketch_file": "/media/shots/extreme_close_up.png", "sheet_page": 1, "position_on_sheet": 1, "shot_code": "ecu", "movement": "none" },
  { "id": 2, "title": "Big Close-Up (BCU)", "description": "Face dominates with little background.", "sketch_file": "02_Big_Close-Up_(BCU).png", "sheet_page": 1, "position_on_sheet": 2, "shot_code": "bcu", "movement": "none" },
  { "id": 3, "title": "Close-Up (CU)", "description": "Head and shoulders.", "sketch_file": "/media/shots/close_up.png", "sheet_page": 1, "position_on_sheet": 3, "shot_code": "cu", "movement": "none" },
  { "id": 4, "title": "Medium Close-Up (MCU)", "description": "Chest-up portrait with context.", "sketch_file": "/media/shots/medium_close_up.png", "sheet_page": 1, "position_on_sheet": 4, "shot_code": "mcu", "movement": "none" },
  { "id": 5, "title": "Medium Shot (MS)", "description": "Waist-up subject.", "sketch_file": "/media/shots/medium_shot (1).png", "sheet_page": 1, "position_on_sheet": 5, "shot_code": "ms", "movement": "none" },
  { "id": 6, "title": "Medium Long Shot (MLS)", "description": "Knees-up subject in space.", "sketch_file": "06_Medium_Long_Shot_(MLS).png", "sheet_page": 1, "position_on_sheet": 6, "shot_code": "mls", "movement": "none" },
  { "id": 7, "title": "Full Shot (FS)", "description": "Full body, readable profile.", "sketch_file": "/media/shots/full_shot.png", "sheet_page": 1, "position_on_sheet": 7, "shot_code": "fs", "movement": "none" },
  { "id": 8, "title": "Wide Shot (WS)", "description": "Subject and environment balanced.", "sketch_file": "08_Wide_Shot_(WS).png", "sheet_page": 1, "position_on_sheet": 8, "shot_code": "ws", "movement": "none" },
  { "id": 9, "title": "Extreme Wide Shot (EWS)", "description": "Tiny subject in big world.", "sketch_file": "/media/shots/extreme_wide_shot.png", "sheet_page": 1, "position_on_sheet": 9, "shot_code": "ews", "movement": "none" },
  { "id": 10, "title": "Two Shot", "description": "Two subjects share the frame.", "sketch_file": "/media/shots/two_shot .png", "sheet_page": 1, "position_on_sheet": 10, "shot_code": "twoshot", "movement": "none" },
  { "id": 11, "title": "Three Shot", "description": "Three subjects staged together.", "sketch_file": "/media/shots/three_shot.png", "sheet_page": 1, "position_on_sheet": 11, "shot_code": "threeshot", "movement": "none" },
  { "id": 12, "title": "Group Shot", "description": "Small group with shared action.", "sketch_file": "/media/shots/group_shot.png", "sheet_page": 1, "position_on_sheet": 12, "shot_code": "groupshot", "movement": "none" },
  { "id": 13, "title": "Eye-Level", "description": "Neutral perspective at subject height.", "sketch_file": "13_Eye-Level.png", "sheet_page": 2, "position_on_sheet": 1, "shot_code": "ms", "movement": "none" },
  { "id": 14, "title": "High Angle", "description": "Camera looks down, subject smaller.", "sketch_file": "/media/shots/high_angle.png", "sheet_page": 2, "position_on_sheet": 2, "shot_code": "high", "movement": "none" },
  { "id": 15, "title": "Low Angle", "description": "Camera looks up, subject stronger.", "sketch_file": "/media/shots/low_angle.png", "sheet_page": 2, "position_on_sheet": 3, "shot_code": "low", "movement": "none" },
  { "id": 16, "title": "Bird's-Eye View", "description": "Top-down overhead layout.", "sketch_file": "/media/shots/birds_eye.png", "sheet_page": 2, "position_on_sheet": 4, "shot_code": "birdseye", "movement": "none" },
  { "id": 17, "title": "Worm's-Eye View", "description": "Extreme low angle from ground.", "sketch_file": "/media/shots/worms_eye.png", "sheet_page": 2, "position_on_sheet": 5, "shot_code": "worm", "movement": "none" },
  { "id": 18, "title": "Dutch Angle", "description": "Horizon is tilted for tension.", "sketch_file": "/media/shots/dutch_angle.png", "sheet_page": 2, "position_on_sheet": 6, "shot_code": "dutch", "movement": "none" },
  { "id": 19, "title": "Over-the-Shoulder (OTS)", "description": "Look past a shoulder to a target.", "sketch_file": "/media/shots/over_the_shoulder.png", "sheet_page": 2, "position_on_sheet": 7, "shot_code": "ots", "movement": "none" },
  { "id": 20, "title": "Point of View (POV)", "description": "Camera sees what subject sees.", "sketch_file": "20_Point_of_View_(POV).png", "sheet_page": 2, "position_on_sheet": 8, "shot_code": "pov", "movement": "none" },
  { "id": 21, "title": "Profile Shot", "description": "Side-on silhouette read.", "sketch_file": "21_Profile_Shot.png", "sheet_page": 2, "position_on_sheet": 9, "shot_code": "profile", "movement": "none" },
  { "id": 22, "title": "Rear Shot", "description": "Subject seen from behind.", "sketch_file": "22_Rear_Shot.png", "sheet_page": 2, "position_on_sheet": 10, "shot_code": "rear", "movement": "none" },
  { "id": 23, "title": "Frontal Shot", "description": "Subject square to camera.", "sketch_file": "23_Frontal_Shot.png", "sheet_page": 2, "position_on_sheet": 11, "shot_code": "frontal", "movement": "none" },
  { "id": 24, "title": "Insert Shot", "description": "Object or detail cuts in close.", "sketch_file": "/media/shots/insert.png", "sheet_page": 2, "position_on_sheet": 12, "shot_code": "insert", "movement": "none" },
  { "id": 25, "title": "Pan Left", "description": "Camera rotates left on tripod.", "sketch_file": "25_Pan_Left.png", "sheet_page": 3, "position_on_sheet": 1, "shot_code": "ws", "movement": "pan_left" },
  { "id": 26, "title": "Pan Right", "description": "Camera rotates right on tripod.", "sketch_file": "26_Pan_Right.png", "sheet_page": 3, "position_on_sheet": 2, "shot_code": "ws", "movement": "pan_right" },
  { "id": 27, "title": "Tilt Up", "description": "Camera tilts upward.", "sketch_file": "/media/shots/tilt.png", "sheet_page": 3, "position_on_sheet": 3, "shot_code": "low", "movement": "tilt_up" },
  { "id": 28, "title": "Tilt Down", "description": "Camera tilts downward.", "sketch_file": "/media/shots/tilt.png", "sheet_page": 3, "position_on_sheet": 4, "shot_code": "high", "movement": "tilt_down" },
  { "id": 29, "title": "Whip Pan", "description": "Fast pan with motion streaks.", "sketch_file": "29_Whip_Pan.png", "sheet_page": 3, "position_on_sheet": 5, "shot_code": "whip", "movement": "whip_right" },
  { "id": 30, "title": "Dolly In", "description": "Camera moves toward subject.", "sketch_file": "30_Dolly_In.png", "sheet_page": 3, "position_on_sheet": 6, "shot_code": "ms", "movement": "dolly_in" },
  { "id": 31, "title": "Dolly Out", "description": "Camera moves away from subject.", "sketch_file": "31_Dolly_Out.png", "sheet_page": 3, "position_on_sheet": 7, "shot_code": "ms", "movement": "dolly_out" },
  { "id": 32, "title": "Truck Left", "description": "Camera moves sideways left.", "sketch_file": "32_Truck_Left.png", "sheet_page": 3, "position_on_sheet": 8, "shot_code": "ws", "movement": "truck_left" },
  { "id": 33, "title": "Truck Right", "description": "Camera moves sideways right.", "sketch_file": "33_Truck_Right.png", "sheet_page": 3, "position_on_sheet": 9, "shot_code": "ws", "movement": "truck_right" },
  { "id": 34, "title": "Pedestal Up", "description": "Camera rises vertically.", "sketch_file": "34_Pedestal_Up.png", "sheet_page": 3, "position_on_sheet": 10, "shot_code": "ms", "movement": "ped_up" },
  { "id": 35, "title": "Pedestal Down", "description": "Camera lowers vertically.", "sketch_file": "35_Pedestal_Down.png", "sheet_page": 3, "position_on_sheet": 11, "shot_code": "ms", "movement": "ped_down" },
  { "id": 36, "title": "Crane / Jib Up", "description": "Sweeping rising move.", "sketch_file": "36_Crane_-_Jib_Up.png", "sheet_page": 3, "position_on_sheet": 12, "shot_code": "ws", "movement": "crane_up" },
  { "id": 37, "title": "Crane / Jib Down", "description": "Sweeping descending move.", "sketch_file": "37_Crane_-_Jib_Down.png", "sheet_page": 4, "position_on_sheet": 1, "shot_code": "ws", "movement": "crane_down" },
  { "id": 38, "title": "Push In", "description": "Slow emotional move closer.", "sketch_file": "38_Push_In.png", "sheet_page": 4, "position_on_sheet": 2, "shot_code": "mcu", "movement": "push_in" },
  { "id": 39, "title": "Pull Out", "description": "Slow reveal away from subject.", "sketch_file": "39_Pull_Out.png", "sheet_page": 4, "position_on_sheet": 3, "shot_code": "mcu", "movement": "pull_out" },
  { "id": 40, "title": "Arc Shot", "description": "Camera curves around subject.", "sketch_file": "/media/shots/arc.png", "sheet_page": 4, "position_on_sheet": 4, "shot_code": "ms", "movement": "arc" },
  { "id": 41, "title": "Orbit Shot", "description": "Full circular move around subject.", "sketch_file": "/media/shots/orbit.png", "sheet_page": 4, "position_on_sheet": 5, "shot_code": "ms", "movement": "orbit" },
  { "id": 42, "title": "Zoom In", "description": "Lens tightens without moving camera.", "sketch_file": "42_Zoom_In.png", "sheet_page": 4, "position_on_sheet": 6, "shot_code": "ms", "movement": "zoom_in" },
  { "id": 43, "title": "Zoom Out", "description": "Lens widens without moving camera.", "sketch_file": "43_Zoom_Out.png", "sheet_page": 4, "position_on_sheet": 7, "shot_code": "ms", "movement": "zoom_out" },
  { "id": 44, "title": "Dolly Zoom", "description": "Move and zoom together for distortion.", "sketch_file": "44_Dolly_Zoom.png", "sheet_page": 4, "position_on_sheet": 8, "shot_code": "ms", "movement": "dolly_zoom" },
  { "id": 45, "title": "Handheld", "description": "Intentional shake, organic energy.", "sketch_file": "45_Handheld.png", "sheet_page": 4, "position_on_sheet": 9, "shot_code": "ms", "movement": "handheld" },
  { "id": 46, "title": "Steadicam", "description": "Smooth moving follow shot.", "sketch_file": "46_Steadicam.png", "sheet_page": 4, "position_on_sheet": 10, "shot_code": "ws", "movement": "steadicam" },
  { "id": 47, "title": "Tracking / Follow", "description": "Camera follows subject path.", "sketch_file": "47_Tracking_-_Follow.png", "sheet_page": 4, "position_on_sheet": 11, "shot_code": "follow", "movement": "follow" },
  { "id": 48, "title": "Static Locked-Off", "description": "No movement, clean composition.", "sketch_file": "48_Static_Locked-Off.png", "sheet_page": 4, "position_on_sheet": 12, "shot_code": "ws", "movement": "none" },
  { "id": 49, "title": "Roll Shot", "description": "Camera rotates on lens axis.", "sketch_file": "49_Roll_Shot.png", "sheet_page": 5, "position_on_sheet": 1, "shot_code": "roll", "movement": "roll" },
  { "id": 50, "title": "Cowboy Shot", "description": "Mid-thigh framing.", "sketch_file": "50_Cowboy_Shot.png", "sheet_page": 5, "position_on_sheet": 2, "shot_code": "cowboy", "movement": "none" },
  { "id": 51, "title": "Dirty Single", "description": "Single framed with foreground obstruction.", "sketch_file": "/media/shots/dirty_single.png", "sheet_page": 5, "position_on_sheet": 3, "shot_code": "dirtysingle", "movement": "none" },
  { "id": 52, "title": "Clean Single", "description": "Isolated one-subject frame.", "sketch_file": "52_Clean_Single.png", "sheet_page": 5, "position_on_sheet": 4, "shot_code": "mcu", "movement": "none" },
  { "id": 53, "title": "Top Shot", "description": "Objects arranged from above.", "sketch_file": "53_Top_Shot.png", "sheet_page": 5, "position_on_sheet": 5, "shot_code": "topshot", "movement": "none" },
  { "id": 54, "title": "Aerial Wide", "description": "High sweeping landscape shot.", "sketch_file": "54_Aerial_Wide.png", "sheet_page": 5, "position_on_sheet": 6, "shot_code": "aerial", "movement": "none" },
  { "id": 55, "title": "Establishing Shot", "description": "Scene geography introduced.", "sketch_file": "/media/shots/establishing_shot.png", "sheet_page": 5, "position_on_sheet": 7, "shot_code": "establish", "movement": "none" },
  { "id": 56, "title": "Reaction Shot", "description": "Subject reacting to off-screen event.", "sketch_file": "56_Reaction_Shot.png", "sheet_page": 5, "position_on_sheet": 8, "shot_code": "reaction", "movement": "none" },
  { "id": 57, "title": "Cutaway", "description": "Related side detail outside main action.", "sketch_file": "/media/shots/cutaway.png", "sheet_page": 5, "position_on_sheet": 9, "shot_code": "cutaway", "movement": "none" },
  { "id": 58, "title": "Reveal Shot", "description": "Foreground or move reveals information.", "sketch_file": "58_Reveal_Shot.png", "sheet_page": 5, "position_on_sheet": 10, "shot_code": "reveal", "movement": "none" },
  { "id": 59, "title": "Silhouette Shot", "description": "Backlit figure shape dominates.", "sketch_file": "59_Silhouette_Shot.png", "sheet_page": 5, "position_on_sheet": 11, "shot_code": "silhouette", "movement": "none" },
  { "id": 60, "title": "Rack Focus Setup", "description": "Focus shifts from foreground to background.", "sketch_file": "60_Rack_Focus_Setup.png", "sheet_page": 5, "position_on_sheet": 12, "shot_code": "rack", "movement": "rack" }
];

export const SHOT_ATLAS: ShotAtlasEntry[] = SHOT_RAW_DATA.map((item) => {
  const id = item.id;
  let category = 'Advanced';

  if (id >= 1 && id <= 9) {
    category = 'Size';
  } else if ([10, 11, 12, 19, 20, 21, 22, 23, 24, 50, 51, 52, 56, 57, 58, 59].includes(id)) {
    category = 'Framing';
  } else if ((id >= 13 && id <= 18) || id === 53 || id === 54) {
    category = 'Angle';
  } else if ((id >= 25 && id <= 47) || id === 49) {
    category = 'Movement';
  } else if (id === 60) {
    category = 'Advanced';
  } else if (id === 48) {
    category = 'Movement'; // Static Locked-Off is technically a movement choice
  } else if (id === 55) {
    category = 'Framing'; // Establishing shot is a framing choice
  }

  return {
    id: String(item.id),
    category,
    label: item.title,
    description: item.description,
    thumbnail: item.sketch_file.startsWith('/media/') ? item.sketch_file : `/assets/atlas/${item.sketch_file}`,
    sketch_image: item.sketch_file.startsWith('/media/') ? item.sketch_file : `/assets/atlas/${item.sketch_file}`,
    shot_code: item.shot_code,
    movement: item.movement,
    sheet_page: item.sheet_page,
    position_on_sheet: item.position_on_sheet,
    technical: {
      movement: item.movement,
      intent: [category]
    }
  };
});
