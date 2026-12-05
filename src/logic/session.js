// Session state (in-memory, one sitting). Pure reducer so it can be unit-tested.
import { getTree, answerNode } from './decisionTree.js';

export const initialState = {
  step: 'welcome', // welcome | body | scale | quality | questions | result
  view: 'front', // front | back
  zone: null,
  quality: null,
  nodeId: null,
  answers: [],
  timeline: [], // [{ level, time }]
  recheck: false,
  history: [], // previous snapshots, for the Back button
};

const snapshot = ({ history, ...rest }) => rest;
const push = (state, next) => ({ ...next, history: [...state.history, snapshot(state)] });

export function reducer(state, action) {
  switch (action.type) {
    case 'START':
      return push(state, { ...state, step: 'body' });

    case 'SET_VIEW':
      return { ...state, view: action.view };

    case 'CONFIRM_ZONE':
      return push(state, { ...state, zone: action.zone, step: 'scale', recheck: false });

    case 'CONFIRM_SEVERITY': {
      const entry = { level: action.level, time: action.time ?? Date.now() };
      if (state.recheck) {
        return push(state, { ...state, timeline: [...state.timeline, entry], step: 'result', recheck: false });
      }
      return push(state, { ...state, timeline: [entry], step: 'quality' });
    }

    case 'SELECT_QUALITY': {
      const tree = getTree(state.zone);
      return push(state, { ...state, quality: action.quality, step: 'questions', nodeId: tree.start, answers: [] });
    }

    case 'ANSWER': {
      const { record, next } = answerNode(state.zone, state.nodeId, action.answer);
      const answers = [...state.answers, record];
      if (next) return push(state, { ...state, answers, nodeId: next });
      return push(state, { ...state, answers, nodeId: null, step: 'result' });
    }

    case 'RECHECK':
      return push(state, { ...state, step: 'scale', recheck: true });

    case 'BACK': {
      if (!state.history.length) return state;
      const prev = state.history[state.history.length - 1];
      return { ...prev, history: state.history.slice(0, -1) };
    }

    case 'RESET':
      return { ...initialState };

    default:
      return state;
  }
}
