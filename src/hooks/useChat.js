// src/hooks/useChat.js
import { auth, db } from "../firebase";
import {
  collection, addDoc, getDocs, query, where, limit, serverTimestamp,
} from "firebase/firestore";

/**
 * หา/สร้างห้องแชท 1:1 ระหว่าง userA กับ userB แล้วคืน chatId
 */
export async function ensure1to1Room(userA, userB) {
  if (!userA || !userB || userA === userB) throw new Error("bad participants");

  // หา room ที่มีคู่เดียวกันอยู่แล้ว
  const q = query(
    collection(db, "chats"),
    where("members", "array-contains", userA),
    limit(20)
  );
  const snap = await getDocs(q);
  let found = snap.docs.find(d => {
    const m = d.data().members || [];
    return m.length === 2 && m.includes(userA) && m.includes(userB);
  });
  if (found) return found.id;

  // ไม่เจอ → สร้างใหม่
  const docRef = await addDoc(collection(db, "chats"), {
    type: "direct",
    members: [userA, userB],       // <- ใช้ array ไว้เช็คง่าย
    lastMessage: null,
    updatedAt: Date.now(),
    createdAt: Date.now(),
  });
  return docRef.id;
}
