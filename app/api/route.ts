import {getChatGPTUser} from "../chatgpt-auth"
import {getDb} from "../../db"
import {spaces} from "../../db/schema"
import {eq,and} from "drizzle-orm"
export async function GET(){
 const u=await getChatGPTUser()
 if(!u)return new Response(null,{status:401})
 const row=await getDb().select({payload:spaces.payload,revision:spaces.revision}).from(spaces).where(eq(spaces.owner,u.userId)).get()
 return Response.json(row||{revision:0},{headers:{"Cache-Control":"private,no-store"}})
}
export async function POST(req:Request){
 const u=await getChatGPTUser()
 if(!u||req.headers.get("content-type")!=="application/json")return new Response(null,{status:403})
 const {revision,payload}=await req.json() as {revision:number,payload:string}
 if(typeof payload!=="string"||payload.length>400000||!Number.isSafeInteger(revision))return new Response(null,{status:400})
 JSON.parse(payload)
 const owner=u.userId,db=getDb()
 const rows=revision?await db.update(spaces).set({revision:revision+1,payload}).where(and(eq(spaces.owner,owner),eq(spaces.revision,revision))).returning({revision:spaces.revision}):await db.insert(spaces).values({owner,revision:1,payload}).onConflictDoNothing().returning({revision:spaces.revision})
 return new Response(null,{status:rows.length?204:409})
}
