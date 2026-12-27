import { newId, type DocNote, type Vec } from '@poulpe/core';
import type { CanvasController } from '../../canvas/controller';
import { editor, ui } from '../../store';
import type { ToolDelegate, ToolModule } from '../types';
import { NoteContext } from './context';
import { deleteNote, flushDraft, focusNoteField, noteStore } from './store';

/*
 * Note : un clic pose une note, qu'on écrit dans la barre du haut ; glisser une note la déplace,
 * Alt + clic ou Suppr la retire. Les notes sont gardées dans le fichier du document, annulables,
 * visibles à l'écran avec tous les outils, mais jamais exportées ni imprimées.
 */

const SIZE = 16;
const BUBBLE_W = 220;

function wrap(ctx: CanvasRenderingContext2D, text: string, width: number): string[] {
  const out: string[] = [];
  for (const para of text.split('\n')) {
    let line = '';
    for (const word of para.split(/\s+/)) {
      const next = line ? `${line} ${word}` : word;
      if (line && ctx.measureText(next).width > width) {
        out.push(line);
        line = word;
      } else line = next;
    }
    out.push(line);
  }
  return out.slice(0, 12);
}

function noteDelegate(c: CanvasController): ToolDelegate {
  type Drag = { id: string; start: Vec; moved: boolean };
  let drag: Drag | null = null;
  /** Une note vient d'être posée : le champ de texte prend le focus au relâchement (le canevas le reprend avant). */
  let fresh = false;
  const unsub = noteStore.subscribe(() => c.requestDraw());
  const unsubDoc = editor.subscribe(() => c.requestDraw());
  const active = () => ui.get().tool === 'note';
  const notes = () => editor.doc.notes ?? [];
  const at = (s: Vec): DocNote | undefined =>
    [...notes()].reverse().find((n) => {
      const p = c.toScreen(n);
      return s.x >= p.x - 2 && s.x <= p.x + SIZE + 2 && s.y >= p.y - 2 && s.y <= p.y + SIZE + 2;
    });

  return {
    get busy() {
      return drag !== null;
    },
    pointerDown(e, p, s) {
      if (!active()) return false;
      flushDraft();
      const hit = at(s);
      if (hit) {
        if (e.altKey) {
          deleteNote(hit.id);
          return true;
        }
        noteStore.set({ selected: hit.id });
        editor.begin();
        drag = { id: hit.id, start: { x: p.x - hit.x, y: p.y - hit.y }, moved: false };
        return true;
      }
      const id = newId('note');
      editor.apply('history.note', (d) => {
        (d.notes ??= []).push({ id, x: Math.round(p.x), y: Math.round(p.y), text: '' });
        return [];
      });
      noteStore.set({ selected: id });
      fresh = true;
      return true;
    },
    pointerMove(_e, p) {
      if (!drag) {
        if (active()) c.requestDraw();
        return false;
      }
      const d = drag;
      d.moved = true;
      editor.preview((doc) => {
        const n = doc.notes?.find((q) => q.id === d.id);
        if (n) {
          n.x = Math.round(p.x - d.start.x);
          n.y = Math.round(p.y - d.start.y);
        }
      });
      return true;
    },
    pointerUp() {
      if (fresh) {
        fresh = false;
        focusNoteField();
        return true;
      }
      if (!drag) return false;
      const d = drag;
      drag = null;
      if (d.moved) editor.commit('history.noteMove');
      else {
        editor.cancel();
        focusNoteField();
      }
      return true;
    },
    cancel() {
      if (drag) editor.cancel();
      drag = null;
    },
    key(e) {
      const sel = noteStore.get().selected;
      if (active() && sel && e.key === 'Delete') {
        deleteNote(sel);
        return true;
      }
      return false;
    },
    draw(ctx) {
      const list = notes();
      if (!list.length) return;
      const sel = noteStore.get().selected;
      ctx.save();
      for (const n of list) {
        const p = c.toScreen(n);
        if (p.x < -SIZE || p.y < -SIZE || p.x > c.width || p.y > c.height) continue;
        ctx.fillStyle = '#ffd84d';
        ctx.strokeStyle = n.id === sel && active() ? '#1a1a1d' : 'rgba(0,0,0,0.45)';
        ctx.lineWidth = n.id === sel && active() ? 2 : 1;
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(p.x + SIZE, p.y);
        ctx.lineTo(p.x + SIZE, p.y + SIZE - 5);
        ctx.lineTo(p.x + SIZE - 5, p.y + SIZE);
        ctx.lineTo(p.x, p.y + SIZE);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.strokeStyle = 'rgba(0,0,0,0.5)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        for (const dy of [4.5, 8, 11.5]) {
          ctx.moveTo(p.x + 3.5, p.y + dy);
          ctx.lineTo(p.x + SIZE - 3.5, p.y + dy);
        }
        ctx.stroke();
      }
      // La note choisie montre son texte dans une bulle.
      const cur = list.find((n) => n.id === sel);
      if (cur && cur.text && active()) {
        const p = c.toScreen(cur);
        ctx.font = '12px system-ui, sans-serif';
        const lines = wrap(ctx, cur.text, BUBBLE_W - 16);
        const h = lines.length * 16 + 12;
        const x = Math.min(Math.max(p.x, 4), Math.max(4, c.width - BUBBLE_W - 4));
        const y = p.y + SIZE + 6 + h > c.height ? p.y - h - 6 : p.y + SIZE + 6;
        ctx.fillStyle = '#fff4b8';
        ctx.strokeStyle = 'rgba(0,0,0,0.45)';
        ctx.fillRect(x, y, BUBBLE_W, h);
        ctx.strokeRect(x + 0.5, y + 0.5, BUBBLE_W, h);
        ctx.fillStyle = '#1a1a1d';
        ctx.textBaseline = 'top';
        lines.forEach((l, i) => ctx.fillText(l, x + 8, y + 6 + i * 16));
      }
      ctx.restore();
    },
    dispose() {
      unsub();
      unsubDoc();
    },
  };
}

const module: ToolModule = { delegate: noteDelegate, context: { note: NoteContext } };

export default module;
