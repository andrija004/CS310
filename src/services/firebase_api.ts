import {
  get,
  push,
  ref,
  remove,
  set,
  update,
  query,
  orderByChild,
  equalTo,
  type DatabaseReference,
} from "firebase/database";
import { getDownloadURL, ref as storageRef, uploadBytes } from "firebase/storage";
import { db, storage } from "./firebase";

const nodeRef = (path: string): DatabaseReference => ref(db, path);

export const api = {
  async get<T>(path: string): Promise<T | null> {
    const snapshot = await get(nodeRef(path));
    return snapshot.exists() ? (snapshot.val() as T) : null;
  },

  async set<T>(path: string, value: T): Promise<void> {
    await set(nodeRef(path), value);
  },

  async update<T extends Record<string, unknown>>(path: string, value: T): Promise<void> {
    await update(nodeRef(path), value);
  },

  async remove(path: string): Promise<void> {
    await remove(nodeRef(path));
  },

  async push<T>(path: string, value: T): Promise<string> {
    const newRef = push(nodeRef(path));
    await set(newRef, value);
    return newRef.key as string;
  },

  async list<T>(path: string): Promise<T[]> {
    const snapshot = await get(nodeRef(path));
    if (!snapshot.exists()) return [];
    return Object.values(snapshot.val() as Record<string, T>);
  },

  async listWithIds<T>(path: string): Promise<Array<T & { id: string }>> {
    const snapshot = await get(nodeRef(path));
    if (!snapshot.exists()) return [];
    const data = snapshot.val() as Record<string, T>;
    return Object.entries(data).map(([id, value]) => ({ id, ...(value as T) }));
  },

  async findByChild<T>(path: string, child: string, value: string) {
    const q = query(nodeRef(path), orderByChild(child), equalTo(value));
    const snapshot = await get(q);
    if (!snapshot.exists()) return [];
    const data = snapshot.val() as Record<string, T>;
    return Object.entries(data).map(([id, item]) => ({ id, ...(item as T) }));
  },

  async uploadFile(file: File, folder = "posters"): Promise<string> {
    const fileName = `${Date.now()}-${file.name}`;
    const fileRef = storageRef(storage, `${folder}/${fileName}`);
    await uploadBytes(fileRef, file);
    return getDownloadURL(fileRef);
  },
};
