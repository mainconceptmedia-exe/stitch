import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { SHOT_ATLAS, ShotAtlasEntry } from '../data/AtlasManifest';

// ─── App Modes ────────────────────────────────────────────────────────────────

export type AppMode =
  | 'asset-gallery'
  | 'brainstorm'
  | 'shot-designer'
  | 'script'
  | 'storyboard'
  | 'playback';

// ─── Core Data Types ─────────────────────────────────────────────────────────

export interface Identity {
  id: string;
  seed: number;
  description: string;
  avatarUrl?: string;
  sceneId: string; // which scene this character belongs to
  dreadlocks?: string;
  bronzeHex?: string;
  facialDetails?: string;
  clothing?: string;
}

export interface GalleryItem {
  id: string; // unique id
  url: string;
  depthUrl?: string; // For Spatial Blocking / ControlNet depth capture
  seed: number;
  timestamp: number;
  note: string;
  sceneId: string; // every shot is filed under a scene
  type?: 'image' | 'video';
}

export interface TimelineShot extends GalleryItem {
  shotId: string; // unique id for Reorder key
  duration: number; // seconds
  transition?: 'cut' | 'cross-fade' | 'fade-to-black';
  atlasId?: string; // New: Link to ShotAtlasEntry
}

// ShotAtlasEntry is now imported from AtlasManifest


export interface DraftShot extends TimelineShot {
  angle?: string;
  lens?: string;
  dolly?: string;
  lighting?: string;
  story?: string;
}

export interface BrainstormItem {
  id: number;
  content: string;
  technique: 'divergent' | 'convergent' | 'lateral';
  tags: string[];
  sceneId: string;
}

export interface ProductionScene {
  id: string;
  name: string;
  createdAt: number;
  timeline: TimelineShot[]; // ordered shot sequence for this scene
  draftTimeline: DraftShot[]; // pre-viz assembly
  scriptText: string;
  brainstorming: BrainstormItem[]; // brainstorming cards for this scene
  isLocked?: boolean; // Production Lock
}

export interface SceneObject {
  id: string;
  sceneId: string;
  type: 'cube' | 'sphere' | 'plane' | 'billboard' | 'character';
  name: string;
  position: [number, number, number];
  rotation: [number, number, number];
  scale: [number, number, number];
  url?: string;
}

export interface Clip {
  id: string;
  type: 'image' | 'video' | 'beat';
  url: string; // for 'beat', this might be empty initially
  depthUrl?: string; // Captured depth pass
  seed: number;
  timestamp: number;
  note: string; // The director note / prompt text
  isVisualBeat?: boolean;
  beatType?: 'scene_heading' | 'character' | 'action' | 'dialogue';
  shotName?: string;
}

// ─── App Settings ─────────────────────────────────────────────────────────────

export type ThemeName = 'dark' | 'light' | 'nordic' | 'lair' | 'neon';

export interface AppSettings {
  apiProvider: 'gemini' | 'replicate';
  aspectRatio: '16:9' | '9:16' | '2.39:1';
  renderQuality: 'draft' | 'master';
  gridVisibility: boolean;
  defaultLens: string;
  autoSnap: boolean;
  autoSaveInterval: number;
  autoSaveFrequency: 'cloud' | 'local';
  exportFormat: 'pdf' | 'png' | 'json';
  theme: ThemeName;
  visualPreset: 'cyber-lair' | 'v-vengeance' | 'providence-gold';
  uiScale: number;
  llcName: string;
  directorName: string;
  masterAudioUrl?: string;
  previewDuration: number; // seconds per clip in Preview Mode (0.5 – 5.0)
}

export const DEFAULT_SETTINGS: AppSettings = {
  apiProvider: 'gemini',
  aspectRatio: '16:9',
  renderQuality: 'draft',
  gridVisibility: true,
  defaultLens: '35mm',
  autoSnap: false,
  autoSaveInterval: 5,
  autoSaveFrequency: 'local',
  exportFormat: 'pdf',
  theme: 'dark',
  visualPreset: 'cyber-lair',
  uiScale: 1.0,
  llcName: 'Main Concept Media',
  directorName: 'Angelo Franklin',
  masterAudioUrl: '',
  previewDuration: 2.0,
};

// ─── Store Shape ──────────────────────────────────────────────────────────────

interface LucidState {
  // Navigation
  currentMode: AppMode | 'settings';
  isRightPanelVisible: boolean;
  setMode: (mode: AppMode | 'settings') => void;
  setRightPanelVisible: (visible: boolean) => void;

  // The Atlas
  masterAtlas: ShotAtlasEntry[];
  selectedAtlasId: string | null;
  setSelectedAtlasId: (id: string | null) => void;
  activeAtlasFilters: string[];
  toggleAtlasFilter: (filter: string) => void;
  clearAtlasFilters: () => void;
  atlasSearchQuery: string;
  setAtlasSearchQuery: (query: string) => void;
  atlasCategory: string;
  setAtlasCategory: (category: string) => void;
  resetAtlas: () => void;
  
  overuseThreshold: number;
  setOveruseThreshold: (threshold: number) => void;

  // Timeline Mutations
  pushShotToActiveScene: (shotId: string) => void;
  addPanelToTimeline: (atlasEntry: ShotAtlasEntry) => void;

  // Scenes
  scenes: ProductionScene[];
  activeSceneId: string;
  setActiveScene: (id: string) => void;
  addScene: (name: string) => void;
  deleteScene: (id: string) => void;
  renameScene: (id: string, name: string) => void;
  toggleSceneLock: (id: string) => void;
  updateSceneScript: (id: string, text: string) => void;
  
  // Brainstorming
  addBrainstormItem: (content: string, technique: 'divergent' | 'convergent' | 'lateral', tags: string[]) => void;
  deleteBrainstormItem: (id: number) => void;
  clearBrainstormItems: () => void;

  // Master Assembly order (Stitcher)
  sceneOrder: string[]; // ordered array of scene IDs for final assembly
  reorderScenes: (orderedIds: string[]) => void;

  // Draft Assembly order
  draftSceneOrder: string[];
  reorderDraftScenes: (orderedIds: string[]) => void;

  // Gallery (all shots, scene-scoped)
  gallery: GalleryItem[];
  addShot: (item: Omit<GalleryItem, 'id' | 'sceneId'>) => void;

  // Master Asset Pool
  clips: Clip[];
  selectedClipId: string | null;
  addClip: (clip: Clip) => void;
  updateClip: (id: string, updates: Partial<Clip>) => void;
  setSelectedClipId: (id: string | null) => void;

  // Identities (scene-scoped)
  identities: Identity[];
  addIdentity: (name: string, desc: string) => void;
  updateIdentity: (seed: number, updates: Partial<Identity>) => void;
  removeIdentity: (seed: number) => void;

  // Timeline per-scene
  addToTimeline: (item: GalleryItem) => void;
  addClipToTimeline: (sceneId: string, clip: Pick<Clip, 'url' | 'seed' | 'note'>) => void;
  removeFromTimeline: (sceneId: string, shotId: string) => void;
  removeShotFromScene: (sceneId: string, shotId: string) => void;
  updateTimelineDuration: (sceneId: string, shotId: string, duration: number) => void;
  updateTimelineTransition: (sceneId: string, shotId: string, transition: 'cut' | 'cross-fade' | 'fade-to-black') => void;
  splitTimelineShot: (sceneId: string, shotId: string) => void;
  reorderTimeline: (sceneId: string, shots: TimelineShot[]) => void;

  // Draft Timeline
  addDraftShot: (sceneId: string, prompt: string, seed: number) => void;
  updateDraftShot: (sceneId: string, shotId: string, updates: Partial<DraftShot>) => void;
  removeDraftShot: (sceneId: string, shotId: string) => void;
  reorderDraftTimeline: (sceneId: string, shots: DraftShot[]) => void;

  // Spatial Blocking / Scene Objects
  sceneObjects: SceneObject[];
  addSceneObject: (obj: Omit<SceneObject, 'id' | 'sceneId'>) => void;
  updateSceneObject: (id: string, updates: Partial<SceneObject>) => void;
  removeSceneObject: (id: string) => void;

  // Director's Notes (keyed by timeline shot instanceId)
  directorNotes: Record<string, string>;
  updateDirectorNotes: (instanceId: string, notes: string) => void;

  // Settings & Project Management
  settings: AppSettings;
  updateSettings: (updates: Partial<AppSettings>) => void;
  hasInitializedMockData: boolean;
  initializeMockData: () => void;
  clearProjectData: () => void;

  // Undo System for Cleared Timelines
  lastClearedTimeline: { sceneId: string; timeline: TimelineShot[] } | null;
  clearActiveSceneTimeline: () => void;
  undoClearActiveSceneTimeline: () => void;
}

// ─── Default Scene ────────────────────────────────────────────────────────────

const DEFAULT_SCENE: ProductionScene = {
  id: 'scene-default',
  name: 'Scene 1',
  createdAt: Date.now(),
  timeline: [],
  draftTimeline: [],
  scriptText: '',
  brainstorming: [],
  isLocked: false,
};

// ─── Store ────────────────────────────────────────────────────────────────────

export const useStore = create<LucidState>()(
  persist(
    (set, get) => ({
      // ── Navigation ──
      currentMode: 'storyboard',
      isRightPanelVisible: true,
      setMode: (mode) => set({ currentMode: mode }),
      setRightPanelVisible: (visible) => set({ isRightPanelVisible: visible }),

      // ── The Atlas ──
      masterAtlas: SHOT_ATLAS,
      selectedAtlasId: null,
      setSelectedAtlasId: (id) => set({ selectedAtlasId: id }),
      activeAtlasFilters: [],
      toggleAtlasFilter: (filter: string) => set((state) => ({
        activeAtlasFilters: state.activeAtlasFilters.includes(filter)
          ? state.activeAtlasFilters.filter((f) => f !== filter)
          : [...state.activeAtlasFilters, filter],
      })),
      clearAtlasFilters: () => set({ activeAtlasFilters: [] }),
      atlasSearchQuery: '',
      setAtlasSearchQuery: (query: string) => set({ atlasSearchQuery: query }),
      atlasCategory: 'All',
      setAtlasCategory: (category: string) => set({ atlasCategory: category }),

      resetAtlas: () => set({
        activeAtlasFilters: [],
        atlasSearchQuery: '',
        atlasCategory: 'All',
        currentMode: 'storyboard',
        isRightPanelVisible: true
      }),

      overuseThreshold: 2,
      setOveruseThreshold: (threshold: number) => set({ overuseThreshold: threshold }),

      // ── Timeline Mutations ──
      pushShotToActiveScene: (shotId) => {
        const { masterAtlas, addPanelToTimeline } = get();
        const entry = masterAtlas.find(a => a.id === shotId);
        
        // Protection check
        const activeScene = get().scenes.find(s => s.id === get().activeSceneId);
        if (activeScene?.isLocked) return;

        if (entry) addPanelToTimeline(entry);
      },

      addPanelToTimeline: (entry: ShotAtlasEntry) => set((state) => {
        if (!state.activeSceneId) return state;
        const scene = state.scenes.find(s => s.id === state.activeSceneId);
        if (!scene || scene.isLocked) return state;

        const newShot: TimelineShot = {
          id: `item-${Date.now()}`,
          shotId: `shot-${Date.now()}`,
          url: entry.thumbnail,
          seed: Math.floor(Math.random() * 1000000),
          timestamp: Date.now(),
          note: entry.description,
          sceneId: state.activeSceneId,
          duration: 2.5,
          atlasId: entry.id,
        };

        return {
          scenes: state.scenes.map(s => s.id === state.activeSceneId
            ? { ...s, timeline: [...s.timeline, newShot] }
            : s
          )
        };
      }),

      // ── Scenes ──
      scenes: [DEFAULT_SCENE],
      activeSceneId: DEFAULT_SCENE.id,
      sceneOrder: [DEFAULT_SCENE.id],
      draftSceneOrder: [DEFAULT_SCENE.id],

      setActiveScene: (id) => set({ activeSceneId: id }),

      reorderScenes: (orderedIds) => set({ sceneOrder: orderedIds }),
      reorderDraftScenes: (orderedIds) => set({ draftSceneOrder: orderedIds }),

      addScene: (name) => {
        const newScene: ProductionScene = {
          id: `scene-${Date.now()}`,
          name,
          createdAt: Date.now(),
          timeline: [],
          draftTimeline: [],
          scriptText: '',
          brainstorming: [],
        };
        set((state) => ({
          scenes: [...state.scenes, newScene],
          activeSceneId: newScene.id,
          // Append to master assembly order
          sceneOrder: [...state.sceneOrder, newScene.id],
          draftSceneOrder: [...state.draftSceneOrder, newScene.id],
        }));
      },

      deleteScene: (id) => {
        set((state) => {
          const remaining = state.scenes.filter((s) => s.id !== id);
          const nextActive =
            state.activeSceneId === id
              ? remaining[0]?.id ?? ''
              : state.activeSceneId;
          return {
            scenes: remaining,
            activeSceneId: nextActive,
            sceneOrder: state.sceneOrder.filter((sid) => sid !== id),
            draftSceneOrder: state.draftSceneOrder.filter((sid) => sid !== id),
          };
        });
      },

      renameScene: (id, name) => {
        set((state) => ({
          scenes: state.scenes.map((s) => (s.id === id ? { ...s, name } : s)),
        }));
      },

      updateSceneScript: (id, text) => {
        set((state) => ({
          scenes: state.scenes.map((s) => (s.id === id ? { ...s, scriptText: text } : s)),
        }));
      },

      toggleSceneLock: (id) => {
        set((state) => ({
          scenes: state.scenes.map((s) => (s.id === id ? { ...s, isLocked: !s.isLocked } : s)),
        }));
      },

      addBrainstormItem: (content, technique, tags) => {
        set((state) => {
          if (!state.activeSceneId) return state;
          const scene = state.scenes.find(s => s.id === state.activeSceneId);
          if (scene?.isLocked) return state;

          const newItem: BrainstormItem = {
            id: Date.now(),
            content,
            technique,
            tags,
            sceneId: state.activeSceneId
          };
          return {
            scenes: state.scenes.map(s => s.id === state.activeSceneId 
              ? { ...s, brainstorming: [newItem, ...(s.brainstorming || [])] }
              : s
            )
          };
        });
      },

      deleteBrainstormItem: (id) => {
        const { activeSceneId } = get();
        set((state) => ({
          scenes: state.scenes.map(s => {
             if (s.id !== activeSceneId) return s;
             return { ...s, brainstorming: s.brainstorming.filter(i => i.id !== id) };
          })
        }));
      },

      clearBrainstormItems: () => {
        const { activeSceneId } = get();
        set((state) => ({
          scenes: state.scenes.map(s => {
             if (s.id !== activeSceneId) return s;
             return { ...s, brainstorming: [] };
          })
        }));
      },

      // ── Gallery ──
      gallery: [],
      addShot: (item) => {
        const { activeSceneId } = get();
        const shot: GalleryItem = { 
          ...item, 
          id: `shot-${Date.now()}-${Math.random()}`,
          sceneId: activeSceneId 
        };
        set((state) => ({ gallery: [shot, ...state.gallery] }));
      },

      // ── Master Asset Pool ──
      clips: [],
      selectedClipId: null,
      addClip: (clip) => {
        set((state) => ({ clips: [clip, ...state.clips] }));
      },
      updateClip: (id, updates) => {
        set((state) => ({
          clips: state.clips.map((c) => (c.id === id ? { ...c, ...updates } : c)),
        }));
      },
      setSelectedClipId: (id) => set({ selectedClipId: id }),

      // ── Identities ──
      identities: [],
      addIdentity: (name, desc) => {
        const { activeSceneId } = get();
        const identity: Identity = {
          id: name,
          description: desc,
          seed: Math.floor(Math.random() * 1_000_000_000),
          sceneId: activeSceneId,
        };
        set((state) => ({ identities: [...state.identities, identity] }));
      },

      removeIdentity: (seed) => {
        set((state) => ({
          identities: state.identities.filter((i) => i.seed !== seed),
        }));
      },
      
      updateIdentity: (seed, updates) => {
        set((state) => ({
          identities: state.identities.map((i) =>
            i.seed === seed ? { ...i, ...updates } : i
          ),
        }));
      },

      // ── Timeline ──
      addToTimeline: (item) => {
        const { activeSceneId } = get();
        const shot: TimelineShot = {
          ...item,
          id: item.id || `shot-${Date.now()}-${Math.random()}`,
          shotId: `tshot-${Date.now()}-${Math.random()}`,
          duration: 3,
          transition: 'cut',
        };
        set((state) => ({
          scenes: state.scenes.map((s) =>
            s.id === activeSceneId
              ? { ...s, timeline: [...s.timeline, shot] }
              : s,
          ),
        }));
      },

      addClipToTimeline: (sceneId, clip) => {
        const shot: TimelineShot = {
          id: `shot-clip-${Date.now()}-${Math.random()}`,
          shotId: `tshot-${Date.now()}-${Math.random()}`,
          url: clip.url,
          depthUrl: (clip as any).depthUrl,
          seed: clip.seed,
          note: clip.note,
          duration: 3,
          timestamp: Date.now(),
          sceneId: sceneId,
          transition: 'cut',
        };
        set((state) => ({
          scenes: state.scenes.map((s) =>
            s.id === sceneId
              ? { ...s, timeline: [...s.timeline, shot] }
              : s,
          ),
        }));
      },

      removeFromTimeline: (sceneId: string, shotId: string) => {
        const scene = get().scenes.find(s => s.id === sceneId);
        if (scene?.isLocked) return;

        set((state) => ({
          scenes: state.scenes.map((s) =>
            s.id === sceneId
              ? { ...s, timeline: s.timeline.filter((t) => t.shotId !== shotId) }
              : s,
          ),
        }));
      },

      removeShotFromScene: (sceneId, shotId) => {
        get().removeFromTimeline(sceneId, shotId);
      },

      updateTimelineDuration: (sceneId, shotId, duration) => {
        set((state) => ({
          scenes: state.scenes.map((s) =>
            s.id === sceneId
              ? {
                  ...s,
                  timeline: s.timeline.map((t) =>
                    t.shotId === shotId ? { ...t, duration: Math.max(1, duration) } : t,
                  ),
                }
              : s,
          ),
        }));
      },

      updateTimelineTransition: (sceneId, shotId, transition) => {
        set((state) => ({
          scenes: state.scenes.map((s) =>
            s.id === sceneId
              ? {
                  ...s,
                  timeline: s.timeline.map((t) =>
                    t.shotId === shotId ? { ...t, transition } : t,
                  ),
                }
              : s,
          ),
        }));
      },

      splitTimelineShot: (sceneId, shotId) => {
        set((state) => ({
          scenes: state.scenes.map((s) => {
            if (s.id !== sceneId) return s;
            const targetIndex = s.timeline.findIndex((t) => t.shotId === shotId);
            if (targetIndex === -1) return s;
            
            const targetShot = s.timeline[targetIndex];
            const halfDuration = Math.max(0.5, targetShot.duration / 2);
            
            const part1: TimelineShot = { ...targetShot, duration: halfDuration };
            const part2: TimelineShot = { ...targetShot, shotId: `tshot-split-${Date.now()}-${Math.random()}`, duration: halfDuration };
            
            const newTimeline = [...s.timeline];
            newTimeline.splice(targetIndex, 1, part1, part2);
            
            return { ...s, timeline: newTimeline };
          }),
        }));
      },

      reorderTimeline: (sceneId, shots) => {
        set((state) => ({
          scenes: state.scenes.map((s) =>
            s.id === sceneId ? { ...s, timeline: shots } : s,
          ),
        }));
      },

      // ── Draft Actions ──
      addDraftShot: (sceneId, prompt, seed) => {
        const shotId = `dshot-${Date.now()}-${Math.random()}`;
        // Simulated AI 'Artist Sketch' / 'Rough Pencil Draft' filter application URL
        const filteredPrompt = prompt + ", graphic novel artist sketch, pencil draft";
        const url = `https://placehold.co/400x225/111827/06b6d4?text=${encodeURIComponent('DRAFT:\n' + prompt.slice(0,10) + '...')}`;
        
        const shot: DraftShot = {
          id: `shot-draft-${Date.now()}-${Math.random()}`,
          shotId,
          url,
          seed,
          timestamp: Date.now(),
          note: filteredPrompt, // Store the baked-in prompt
          sceneId,
          duration: 3,
          transition: 'cut',
          angle: 'Eye Level',
          lens: '50mm',
          dolly: 'Static',
          lighting: 'Natural',
          story: 'Rough pre-viz idea.' // Default story
        };
        set((state) => ({
          scenes: state.scenes.map((s) =>
            s.id === sceneId
              ? { ...s, draftTimeline: [...s.draftTimeline, shot] }
              : s,
          ),
        }));
      },
      updateDraftShot: (sceneId, shotId, updates) => {
        set((state) => ({
          scenes: state.scenes.map((s) =>
            s.id === sceneId
              ? {
                  ...s,
                  draftTimeline: s.draftTimeline.map((d) =>
                    d.shotId === shotId ? { ...d, ...updates } : d,
                  ),
                }
              : s,
          ),
        }));
      },
      removeDraftShot: (sceneId, shotId) => {
        set((state) => ({
          scenes: state.scenes.map((s) =>
            s.id === sceneId
              ? { ...s, draftTimeline: s.draftTimeline.filter((d) => d.shotId !== shotId) }
              : s,
          ),
        }));
      },
      reorderDraftTimeline: (sceneId, shots) => {
        set((state) => ({
          scenes: state.scenes.map((s) =>
            s.id === sceneId ? { ...s, draftTimeline: shots } : s,
          ),
        }));
      },

      // ── Spatial Blocking ──
      sceneObjects: [],
      addSceneObject: (obj) => {
        const { activeSceneId } = get();
        const newObj: SceneObject = {
          ...obj,
          id: `obj-${Date.now()}-${Math.random()}`,
          sceneId: activeSceneId,
        };
        set((state) => ({ sceneObjects: [...state.sceneObjects, newObj] }));
      },
      updateSceneObject: (id, updates) => {
        set((state) => ({
          sceneObjects: state.sceneObjects.map((o) => (o.id === id ? { ...o, ...updates } : o)),
        }));
      },
      removeSceneObject: (id) => {
        set((state) => ({
          sceneObjects: state.sceneObjects.filter((o) => o.id !== id),
        }));
      },

      // ── Director's Notes ──
      directorNotes: {},
      updateDirectorNotes: (instanceId, notes) =>
        set((state) => ({
          directorNotes: { ...state.directorNotes, [instanceId]: notes },
        })),

      // ── Settings ──
      settings: DEFAULT_SETTINGS,
      updateSettings: (updates) => {
        set((state) => ({
          settings: { ...state.settings, ...updates },
        }));
      },

      hasInitializedMockData: false,
      initializeMockData: () => {
        const s1Id = `scene-mock-1`;
        const s2Id = `scene-mock-2`;
        const s3Id = `scene-mock-3`;
        set({
          hasInitializedMockData: true,
          scenes: [
            {
              id: s1Id,
              name: 'The Lair',
              createdAt: Date.now(),
              timeline: [],
              draftTimeline: [],
              scriptText: "INT. THE LAIR - NIGHT\\n\\nShadows stretch across a massive vault. Data streams flow like rivers of code.\\n\\nCYPHER\\nWe breached the firewall.",
              brainstorming: [],
            },
            {
              id: s2Id,
              name: 'The Chase',
              createdAt: Date.now(),
              timeline: [],
              draftTimeline: [],
              scriptText: "EXT. NEON STREET - CONTINUOUS\\n\\nRain pours as the vehicle slides around a corner, sparks flying from the chassis.\\n\\nDRIVER\\nHang on!",
              brainstorming: [],
            },
            {
              id: s3Id,
              name: 'The Resolution',
              createdAt: Date.now(),
              timeline: [],
              draftTimeline: [],
              scriptText: "INT. SAFE HOUSE - DAWN\\n\\nThe neon lights reflect in the rearview mirror. Silence finally falls.\\n\\nCYPHER\\nWe made it.",
              brainstorming: [],
            }
          ],
          activeSceneId: s1Id,
          sceneOrder: [s1Id, s2Id, s3Id],
          draftSceneOrder: [s1Id, s2Id, s3Id],
          currentMode: 'script'
        });
      },

      clearProjectData: () => {
        set({
          scenes: [DEFAULT_SCENE],
          activeSceneId: DEFAULT_SCENE.id,
          sceneOrder: [DEFAULT_SCENE.id],
          draftSceneOrder: [DEFAULT_SCENE.id],
          gallery: [],
          clips: [],
          identities: [],
          sceneObjects: [],
          directorNotes: {},
          currentMode: 'storyboard',
          hasInitializedMockData: false,
          lastClearedTimeline: null,
        });
      },

      lastClearedTimeline: null,

      clearActiveSceneTimeline: () => {
        const { activeSceneId, scenes } = get();
        const scene = scenes.find((s) => s.id === activeSceneId);
        
        if (!scene || scene.isLocked || scene.timeline.length === 0) return;

        set((state) => ({
          lastClearedTimeline: { sceneId: activeSceneId, timeline: scene.timeline },
          scenes: state.scenes.map((s) =>
            s.id === activeSceneId ? { ...s, timeline: [] } : s
          ),
        }));
      },

      undoClearActiveSceneTimeline: () => {
        const { lastClearedTimeline, activeSceneId } = get();
        if (!lastClearedTimeline || lastClearedTimeline.sceneId !== activeSceneId) return;

        set((state) => ({
          scenes: state.scenes.map((s) =>
            s.id === activeSceneId ? { ...s, timeline: lastClearedTimeline.timeline } : s
          ),
          lastClearedTimeline: null,
        }));
      },
    }),
    {
      name: 'lucid-v2-storage',
      storage: createJSONStorage(() => localStorage),
    },
  ),
);