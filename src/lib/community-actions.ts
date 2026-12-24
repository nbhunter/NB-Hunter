"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import {
  allow,
  cleanText,
  clientKey,
  createMember,
  currentMember,
  endMemberSession,
  normaliseUsername,
  startMemberSession,
  validUsername,
  verifyMember,
} from "./member";
import { directRoom, joinRoom } from "./community";

function str(value: FormDataEntryValue | null) {
  return String(value ?? "");
}

async function ipKey(scope: string) {
  const list = await headers();
  return `${scope}:${clientKey(list)}`;
}

export async function joinAction(formData: FormData) {
  const username = normaliseUsername(str(formData.get("username")));
  const name = cleanText(formData.get("name"), 40);
  const password = str(formData.get("password"));
  const confirm = str(formData.get("confirm"));

  if (!(await allow(await ipKey("join"), 6, 15 * 60 * 1000))) {
    redirect("/join?error=slow");
  }
  if (!validUsername(username)) redirect("/join?error=username");
  if (password.length < 8) redirect("/join?error=password");
  if (password !== confirm) redirect("/join?error=match");

  const member = await createMember(username, name, password);
  if (!member) redirect("/join?error=taken");

  await startMemberSession(member.id);
  revalidatePath("/community");
  redirect("/community?welcome=1");
}

export async function signinAction(formData: FormData) {
  const username = str(formData.get("username"));
  const password = str(formData.get("password"));

  if (!(await allow(await ipKey("signin"), 8, 10 * 60 * 1000))) {
    redirect("/signin?error=slow");
  }

  const member = await verifyMember(username, password);
  if (!member) redirect("/signin?error=bad");

  await startMemberSession(member.id);
  revalidatePath("/community");
  redirect("/community");
}

export async function signoutAction() {
  await endMemberSession();
  revalidatePath("/community");
  redirect("/");
}

export async function joinRoomAction(formData: FormData) {
  const member = await currentMember();
  if (!member) redirect("/signin");
  const roomId = Number(str(formData.get("roomId")));
  if (Number.isInteger(roomId) && roomId > 0) await joinRoom(roomId, member.id);
  revalidatePath("/community");
  redirect(`/community/r/${roomId}`);
}

export async function directAction(formData: FormData) {
  const member = await currentMember();
  if (!member) redirect("/signin");
  const other = Number(str(formData.get("memberId")));
  if (!Number.isInteger(other) || other <= 0) redirect("/community");

  const room = await directRoom(member.id, other);
  if (!room) redirect("/community?error=dm");
  revalidatePath("/community");
  redirect(`/community/r/${room}`);
}
