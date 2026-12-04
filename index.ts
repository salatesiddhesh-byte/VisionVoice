import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import multer from 'multer'
import rateLimit from 'express-rate-limit'
import OpenAI from 'openai'
import { z } from 'zod'

const app=express()
const port=Number(process.env.PORT||5000)
app.use(cors({origin:process.env.CLIENT_ORIGIN||'http://localhost:5173'}))
app.use(express.json({limit:'1mb'}))
app.use('/api/ai',rateLimit({windowMs:60_000,max:20,standardHeaders:true,legacyHeaders:false}))
const upload=multer({storage:multer.memoryStorage(),limits:{fileSize:5*1024*1024},fileFilter:(_req,file,cb)=>file.mimetype.startsWith('image/')?cb(null,true):cb(new Error('Only image uploads are supported.'))})
const client=process.env.OPENAI_API_KEY?new OpenAI({apiKey:process.env.OPENAI_API_KEY}):null
app.get('/api/health',(_req,res)=>res.json({ok:true,aiConfigured:Boolean(client)}))
app.post('/api/ai/chat',async(req,res)=>{
 const parsed=z.object({message:z.string().min(1).max(5000)}).safeParse(req.body)
 if(!parsed.success)return res.status(400).json({error:'Please provide a question.'})
 if(!client)return res.status(503).json({error:'AI is not configured. Add OPENAI_API_KEY to server .env.'})
 try{
  const response=await client.chat.completions.create({model:process.env.OPENAI_MODEL||'gpt-4.1-mini',messages:[{role:'system',content:'You are VisionVoice, a patient educational assistant. Explain concepts clearly and accessibly for students. Use plain language and structure answers for listening.'},{role:'user',content:parsed.data.message}],max_tokens:700})
  res.json({answer:response.choices[0]?.message?.content||'I could not create an answer.'})
 }catch(e){console.error(e);res.status(502).json({error:'The AI service could not complete the request.'})}
})
app.post('/api/ai/describe-image',upload.single('image'),async(req,res)=>{
 if(!req.file)return res.status(400).json({error:'Please upload an image.'})
 if(!client)return res.status(503).json({error:'AI is not configured. Add OPENAI_API_KEY to server .env.'})
 try{
  const data=`data:${req.file.mimetype};base64,${req.file.buffer.toString('base64')}`
  const response=await client.chat.completions.create({model:process.env.OPENAI_MODEL||'gpt-4.1-mini',messages:[{role:'system',content:'Describe images for a visually impaired student. Be clear, organized and educational. Describe visible evidence, explain diagram structure and labels where legible, and clearly state uncertainty. Never guess unreadable labels.'},{role:'user',content:[{type:'text',text:'Describe this educational image so a student who cannot see it can understand it.'},{type:'image_url',image_url:{url:data,detail:'high'}}]}],max_tokens:800})
  res.json({description:response.choices[0]?.message?.content||'No description was returned.'})
 }catch(e){console.error(e);res.status(502).json({error:'The image could not be described.'})}
})
app.post('/api/ai/summarize',async(req,res)=>{
 const parsed=z.object({text:z.string().min(1).max(12000)}).safeParse(req.body)
 if(!parsed.success)return res.status(400).json({error:'Text is required.'})
 if(!client)return res.status(503).json({error:'AI is not configured.'})
 try{const r=await client.chat.completions.create({model:process.env.OPENAI_MODEL||'gpt-4.1-mini',messages:[{role:'system',content:'Summarize study material in simple, accessible language with key points.'},{role:'user',content:parsed.data.text}],max_tokens:700});res.json({summary:r.choices[0]?.message?.content||''})}
 catch{res.status(502).json({error:'Could not summarize this content.'})}
})
app.post('/api/ai/generate-quiz',async(req,res)=>{
 const parsed=z.object({topic:z.string().min(1).max(200)}).safeParse(req.body)
 if(!parsed.success)return res.status(400).json({error:'Topic is required.'})
 if(!client)return res.status(503).json({error:'AI is not configured.'})
 try{const r=await client.chat.completions.create({model:process.env.OPENAI_MODEL||'gpt-4.1-mini',response_format:{type:'json_object'},messages:[{role:'system',content:'Generate 5 educational multiple-choice questions. Return JSON: {"questions":[{"question":"...","options":["...","...","...","..."],"correctIndex":0,"explanation":"..."}]}. Correct index must be 0-3.'},{role:'user',content:`Topic: ${parsed.data.topic}`}],max_tokens:900});res.json(JSON.parse(r.choices[0]?.message?.content||'{"questions":[]}'))}
 catch{res.status(502).json({error:'Could not generate quiz questions.'})}
})
app.use((err:any,_req:express.Request,res:express.Response,_next:express.NextFunction)=>{res.status(400).json({error:err.message||'Request error'})})
app.listen(port,()=>console.log(`VisionVoice API listening on http://localhost:${port}`))
