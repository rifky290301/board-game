import { ROOM_CODE_LENGTH } from "@kj/game";
import { notFound } from "next/navigation";
import { RoomScreen } from "@/components/room/room-screen";

export default async function RoomPage({ params }: PageProps<"/room/[code]">) {
  const code = (await params).code.toUpperCase();
  if (code.length !== ROOM_CODE_LENGTH) notFound();
  return <RoomScreen key={code} code={code} />;
}
