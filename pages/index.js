import Head from 'next/head'
import { useMemo, useRef, useState } from 'react'

const COMPANY = {
  name: 'BEES СТРОЙ',
  legalName: 'ООО "БИС Строй"',
  phone: '+7 (988) 799-60-60',
  email: 'info@beesstroy.ru',
  address: 'Дагестан, Махачкала, пр-т Акушинского, 00',
  regions: 'Дагестан',
  ogImage: '/og-bees.jpg',
}

function Input(props){ return <input {...props} className={'input '+(props.className||'')}/> }
function Textarea(props){ return <textarea {...props} className={'textarea '+(props.className||'')}/> }

function LeadForm({ source='hero' }){
  const [loading,setLoading]=useState(false)
  const [done,setDone]=useState(false)
  const ref=useRef(null)
  async function onSubmit(e){
    e.preventDefault(); setLoading(true)
    const form=new FormData(ref.current)
    const payload=Object.fromEntries(form.entries())
    try{
      const r=await fetch('/api/lead',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({title:'Новая заявка (форма)',source,...payload})})
      if(!r.ok) throw new Error('fail')
      setDone(true); ref.current?.reset()
    }catch(err){ alert('Не удалось отправить. Проверьте логи Vercel → Deployments → Function Logs.') }
    finally{ setLoading(false) }
  }
  if(done) return <div className='card border-green-600'><div className='card-content text-center'><div className='mx-auto mb-2 h-10 w-10 rounded-full bg-green-100 flex items-center justify-center'>✓</div><p className='text-lg font-semibold'>Заявка отправлена!</p><p className='text-gray-500'>Свяжемся в ближайшие 15 минут.</p><button className='btn mt-4' onClick={()=>setDone(false)}>Ок</button></div></div>
  return <div className='card'><div className='card-header'>Рассчитать стоимость дома</div><div className='card-content'>
    <form ref={ref} onSubmit={onSubmit} className='space-y-3'>
      <input type='hidden' name='region' value={COMPANY.regions}/>
      <div className='grid gap-3 sm:grid-cols-2'><Input required name='name' placeholder='Ваше имя'/><Input required name='phone' placeholder='Телефон' inputMode='tel'/></div>
      <Textarea name='comment' placeholder='Кратко о задаче: материал, метраж, участок'/>
      <button className='btn w-full' disabled={loading}>{loading?'Отправляем…':'Получить смету'}</button>
      <p className='text-center text-xs text-gray-500'>Нажимая кнопку, вы соглашаетесь с обработкой персональных данных.</p>
    </form>
  </div></div>
}

function Quiz({ onClose }){
  const [step,setStep]=useState(0)
  const [loading,setLoading]=useState(false)
  const [data,setData]=useState({})
  const questions=[
    { key:'type',  label:'Какой дом хотите построить?', options:['Каркасный','Газобетон','Кирпич','Другое'] },
    { key:'area',  label:'Планируемая площадь (м²)', input:true, placeholder:'Например: 120' },
    { key:'land',  label:'Есть ли участок?', options:['Да','Нет','В процессе покупки'] },
    { key:'start', label:'Когда планируете начать?', options:['Сразу','В течение 3 месяцев','Через 6 месяцев','Позже'] },
    { key:'budget',label:'Планируемый бюджет', options:['До 3 млн','3–5 млн','Более 5 млн'] },
  ]
  const isLast = step >= questions.length
  function setField(k,v){ setData(d=>({ ...d, [k]:v })) }
  async function submitLead(e){
    e.preventDefault(); setLoading(true)
    try{
      const r=await fetch('/api/lead',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({title:'Новая заявка (квиз)',...data})})
      if(!r.ok) throw new Error('fail')
      onClose(); alert('Спасибо! Мы свяжемся с вами в ближайшее время.')
    } finally { setLoading(false) }
  }
  return <div className='fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4'>
    <div className='card max-w-xl w-full'>
      <div className='card-header flex justify-between'>Быстрый квиз<button className='btn btn-secondary' onClick={onClose}>Закрыть</button></div>
      <div className='card-content'>
        {!isLast ? <div>
          <p className='font-medium'>{questions[step].label}</p>
          {questions[step].input ? <div className='mt-3 space-y-3'>
            <Input placeholder={questions[step].placeholder} onChange={e=>setField(questions[step].key, e.target.value)}/>
          </div> : <div className='mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2'>
            {questions[step].options.map(opt=><button key={opt} className='btn btn-secondary' onClick={()=>setField(questions[step].key,opt)}>{opt}</button>)}
          </div>}
          <div className='mt-6 flex items-center justify-between'>
            <button className='btn btn-secondary' onClick={()=>setStep(s=>Math.max(0,s-1))} disabled={step===0}>Назад</button>
            <button className='btn' onClick={()=>setStep(s=>s+1)}>Далее</button>
          </div>
          <p className='mt-2 text-xs text-gray-500'>Шаг {step+1} из {questions.length}</p>
        </div> : <form onSubmit={submitLead} className='space-y-3'>
          <p className='font-medium'>Оставьте контакты, вышлем смету и рекомендации</p>
          <Input required placeholder='Ваше имя' onChange={e=>setField('name', e.target.value)}/>
          <Input required placeholder='Телефон' inputMode='tel' onChange={e=>setField('phone', e.target.value)}/>
          <Textarea placeholder='Комментарий (необязательно)' onChange={e=>setField('comment', e.target.value)}/>
          <button className='btn w-full' disabled={loading}>{loading?'Отправляем…':'Получить смету'}</button>
          <p className='text-center text-xs text-gray-500'>Нажимая кнопку, вы соглашаетесь с обработкой персональных данных.</p>
        </form>}
      </div>
    </div>
  </div>
}

export default function Home(){
  const [showQuiz,setShowQuiz]=useState(false)
  const jsonLd = useMemo(()=>({ "@context":"https://schema.org","@type":"LocalBusiness",
    name:COMPANY.name, telephone:COMPANY.phone, email:COMPANY.email,
    address:{ "@type":"PostalAddress", streetAddress:COMPANY.address, addressRegion:'Дагестан', addressCountry:'RU' },
    areaServed:COMPANY.regions, url: typeof window!=='undefined'?window.location.href:'https://example.com',
    openingHours:'Mo-Fr 09:00-18:00' }),[])
  return <>
    <Head>
      <title>BEES СТРОЙ — строительство домов под ключ в Дагестане</title>
      <meta name='description' content='Строительство домов под ключ в Дагестане: проект, фундамент, инженерка, отделка, благоустройство. Пожизненная гарантия, сроки от 3 месяцев, рассрочка и маткапитал.'/>
      <meta property='og:title' content='BEES СТРОЙ — строительство под ключ'/>
      <meta property='og:description' content='Пожизненная гарантия. Срок от 3 месяцев. Рассрочка + маткапитал.'/>
      <meta property='og:image' content={COMPANY.ogImage}/>
      <script type='application/ld+json' dangerouslySetInnerHTML={{__html: JSON.stringify(jsonLd)}}/>
    </Head>
    <main>
      <section className='relative'>
        <div className='container grid grid-cols-1 items-center gap-8 py-16 md:grid-cols-2 md:py-24'>
          <div>
            <div className='badge'>10+ лет опыта • 50+ сданных домов</div>
            <h1 className='mt-4 text-3xl font-bold md:text-5xl'>Строительство домов под ключ в {COMPANY.regions}</h1>
            <div className='mt-8 flex flex-wrap items-center gap-3'>
              <a href={'tel:'+COMPANY.phone.replace(/[^\d+]/g,'')} className='btn'>Позвонить: {COMPANY.phone}</a>
              <button className='btn btn-secondary' onClick={()=>setShowQuiz(true)}>Пройти квиз за 60 сек</button>
            </div>
            <p className='mt-3 text-xs text-gray-500'>Ответьте на 5 вопросов и получите технический проект в подарок</p>
          </div>
          <div><LeadForm source='hero'/></div>
        </div>
      </section>

      <section className='border-y bg-white'>
        <div className='container py-12 md:py-16 grid gap-6 sm:grid-cols-3'>
          {['50+ сданных проектов','Работаем с 2015 года','Фиксируем в договоре'].map(t=>(
            <div key={t} className='flex items-center gap-3'>✓<p className='font-medium'>{t}</p></div>
          ))}
        </div>
      </section>

      <footer className='border-t bg-white'>
        <div className='container py-12 grid gap-6 md:grid-cols-3'>
          <div><p className='text-lg font-bold'>{COMPANY.name}</p><p className='mt-2 text-sm text-gray-500'>Строительство домов под ключ в {COMPANY.regions}. Проект, строительство, инженерка, благоустройство.</p></div>
          <div><p className='font-semibold'>Контакты</p><ul className='mt-2 space-y-1 text-sm'><li>📞 {COMPANY.phone}</li><li>✉️ {COMPANY.email}</li><li>📍 {COMPANY.address}</li></ul></div>
          <div><p className='font-semibold'>Оставить заявку</p><LeadForm source='footer'/></div>
        </div>
        <p className='container pb-8 text-xs text-gray-500'>© {new Date().getFullYear()} {COMPANY.legalName}. Политика конфиденциальности.</p>
      </footer>

      <div className='fixed bottom-6 right-6 z-50 flex gap-2'>
        <button className='btn btn-secondary' onClick={()=>setShowQuiz(true)}>Пройти квиз</button>
        <a className='btn' href={'tel:'+COMPANY.phone.replace(/[^\d+]/g,'')}>Бесплатная консультация</a>
      </div>

      {showQuiz && <Quiz onClose={()=>setShowQuiz(false)}/>}
    </main>
  </>
}
