import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth/current-user";
import { prisma } from "@/lib/auth/db";

export async function PATCH(request: Request) {
  const user = await getSessionUser();
  if (!user?.weaverId || user.role !== "WEAVER") return new Response(null, {status: 403});
  const payload = await request.json().catch(() => null);
  const years = payload?.years;
  if (typeof years !== "string" || !/^(?:[0-9]{1,2})?$/.test(years)) {
    return new Response(null, {status: 400});
  }
  const profile = await prisma.weaverProfile.findUniqueOrThrow({where: {id:user.weaverId}});
  const tags: string[] = JSON.parse(profile.categoriesJson);
  const updated = tags.filter(tag => !tag.startsWith("years:"));
  if (years) updated.push("years:" + Number(years));
  const result = await prisma.weaverProfile.updateMany({
    where: {id:profile.id, categoriesJson:profile.categoriesJson},
    data: {categoriesJson:JSON.stringify(updated)}
  });
  return NextResponse.json({ok:result.count === 1},{status:result.count === 1 ? 200 : 409});
}
