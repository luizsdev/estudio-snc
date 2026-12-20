// Cada caminho aponta para uma linha do catálogo. Os preços vêm do HTML.
const paths = {
  'Fazer um ensaio': {
    'Retrato individual · 1 look e 1 fundo': {
      ask: 'Quantas fotos?',
      choices: {'5 fotos': 'exp5', '10 fotos': 'exp10'},
      reason: 'O Express inclui direção e fotos tratadas em uma sessão individual com um look e um fundo.'
    },
    'Ensaio com direção criativa': {
      ask: 'Quantas fotos editadas?',
      choices: {'20 fotos':'foto20', '30 fotos':'foto30', '40 fotos':'foto40', '60 fotos':'foto60'},
      reason: 'O ensaio profissional dá tempo para planejar as variações com direção criativa.'
    }
  },
  'Produzir conteúdo': {
    'Reels editados': {
      ask: 'Quantos vídeos?',
      choices: {'1 vídeo':'video1', '3 vídeos':'video3', '5 vídeos':'video5', '7 vídeos':'video7'},
      reason: 'Inclui gravação profissional, edição padrão e uma rodada de ajustes por Reel de até 60 segundos.'
    },
    'Fotos e vídeos editados': {
      ask: 'Qual combinação?',
      choices: {'20 fotos + 1 vídeo':'essential','25 fotos + 2 vídeos':'content','30 fotos + 3 vídeos':'creative','30 fotos + 5 vídeos':'campaign','50 fotos + 7 vídeos':'premium'},
      reason: 'Você produz os dois formatos com direção e edição na mesma sessão. Cada Reel tem até 60 segundos.'
    },
    'Gravação sem edição': {
      ask: 'Quem vai gravar?',
      choices: {'Eu, com orientação inicial':'self','Operador com celular':'assistido','Operador com câmera':'rec'},
      reason: 'O preço é por hora de gravação, sem montagem de Reels.'
    }
  },
  'Usar o espaço': {
    'Locação com minha equipe': {
      ask: 'Por quanto tempo?',
      choices: {'1 hora':'loc1','2 horas':'loc2','3 horas':'loc3','4 horas':'loc4'},
      reason: 'A locação cobre o período escolhido. Sua equipe cuida da fotografia, operação e edição.'
    },
    'Maquiagem antes da sessão': {
      ask: 'Quer incluir babyliss?',
      choices: {'Só maquiagem':'beauty','Maquiagem e babyliss':'beauty'},
      reason: 'O preparo é cobrado por pessoa e sessão, sem reduzir o tempo do ensaio. Depende da disponibilidade da maquiadora.'
    }
  },
  'Mostrar produtos ou looks': {
    'Vídeos de provador': {
      ask: 'Qual apoio na gravação?',
      choices: {'Minha equipe grava':'provSelf','Ajuda com celular':'provAssist','Direção e vídeos editados':'provCompleto'},
      reason: 'A modalidade acompanha o apoio escolhido. Modelo, maquiagem e styling são à parte.'
    },
    'Fotos de looks': {
      ask: 'Quantos looks?',
      choices: {'Até 5':'mini','6 a 10':'colecao','11 a 20':'completa'},
      reason: 'É a menor coleção que comporta essa faixa de looks. As trocas entram no tempo e a modelo é contratada à parte.'
    },
    'Fotos de produtos sem modelo': {
      ask: 'Que tipo de produto?',
      choices: {'Produto padrão':'produto','Reflexivo ou montagem especial':'produto'},
      reason: 'Fundo e iluminação padronizados para e-commerce.'
    },
    'Enviar peças à distância': {
      ask: 'Qual entrega?',
      choices: {'50 fotos + 2 vídeos':'distancia','30 fotos + 4 vídeos':'mes'},
      reason: 'Você envia as peças e a SNC cuida da produção com modelo parceira, direção e edição. Combine fretes e direitos de uso.'
    }
  },
  'Planejar minhas redes': {
    'Consultoria individual': {
      ask: 'Onde prefere conversar?',
      choices: {'Online':'online','Presencial':'presencial'},
      reason: 'Inclui análise do Instagram e plano de 30 dias em PDF. A execução fica com você.'
    },
    'Conteúdo todo mês': {
      ask: 'Qual acompanhamento?',
      choices: {'Só produção':'clube','Gestão e 1 encontro':'mensal','Gestão e 2 encontros':'quinzenal'},
      reason: 'A frequência e o nível de gestão correspondem à sua rotina mensal.'
    }
  }
}

const quiz = document.querySelector('#quiz')
const result = document.querySelector('#result')
const guide = document.querySelector('#guia')
const packageRow = key => document.getElementById('pacote-' + key)
const money = row => row.querySelector('strong').lastChild.textContent.trim()
const number = row => Number(money(row).split('/')[0].replace(/\D/g, ''))


const question = document.querySelector('#question')
const answers = document.querySelector('#answers')
const back = document.querySelector('#backQuiz')
const choices = []

const reais = new Intl.NumberFormat('pt-BR', {style:'currency', currency:'BRL', maximumFractionDigits:0})

function showBudget(path, unit, previous) {
  const maxPrice = Math.max(...Object.values(path.choices).map(key => number(packageRow(key))))
  const ceiling = Math.max(500, Math.ceil(maxPrice * 1.5 / 100) * 100)
  const form = document.createElement('form')
  form.className = 'budget'
  form.innerHTML = `
    <div class="budgetValue">
      <button type="button" aria-label="Diminuir dez reais">−</button>
      <div><output for="limit"></output><small></small></div>
      <button type="button" aria-label="Aumentar dez reais">+</button>
    </div>
    <input id="limit" aria-labelledby="question" type="range" min="0" max="${ceiling}" step="10">
    <div class="ends" aria-hidden="true"><span>${reais.format(0)}</span><span>${reais.format(ceiling)}</span></div>
    <button class="button" type="submit">Ver recomendação <span aria-hidden="true">→</span></button>
    <button type="button" class="unlimited">Sem limite definido</button>`
  const slider = form.querySelector('input')
  const [less, more, , unlimited] = form.querySelectorAll('button')
  const value = form.querySelector('output')
  form.querySelector('small').textContent = unit.trim()
  slider.value = previous ?? ceiling / 2
  function update() {
    const amount = slider.valueAsNumber
    value.textContent = reais.format(amount)
    slider.setAttribute('aria-valuetext',value.textContent + unit)
    slider.style.setProperty('--progress', amount / ceiling * 100 + '%')
    less.disabled = amount === 0
    more.disabled = amount === ceiling
  }
  function finish(amount) {
    choices.push(amount)
    showStep()
  }
  slider.oninput = update
  less.onclick = () => { slider.stepDown(); update() }
  more.onclick = () => { slider.stepUp(); update() }
  unlimited.onclick = () => finish(null)
  form.onsubmit = event => {
    event.preventDefault()
    finish(slider.valueAsNumber)
  }
  slider.onkeydown = event => {
    if (event.key === 'Enter') {
      event.preventDefault()
      form.requestSubmit()
    }
  }
  update()
  answers.append(form)
}

function showStep(previous) {
  quiz.classList.remove('booking')
  back.onclick = () => showStep(choices.pop())
  const [goal, format, delivery, budget] = choices
  const index = choices.length
  const path = paths[goal]?.[format]
  const key = path?.choices[delivery]
  const row = key && packageRow(key)
  const price = row ? money(row) : ''
  const unit = price.endsWith('/h') ? ' por hora' : price.endsWith('/mês') ? ' por mês' : key === 'beauty' ? ' por pessoa' : ''
  const questions = ['O que você precisa?', 'Qual formato?', path?.ask, 'Qual é seu limite' + unit + '?', 'Nossa sugestão']
  document.querySelector('#step').textContent = index === 4 ? 'Estúdio SNC' : 'Pergunta ' + (index + 1) + ' de 4'
  question.textContent = questions[index]
  document.querySelector('.scene img').src = 'fotos/' + ['ig2','retrato','aniversario','ig0','ig1'][index] + '.jpg'
  answers.replaceChildren()
  result.hidden = index !== 4
  document.querySelector('.quizTop a').hidden = index === 4
  back.hidden = !index
  if (index === 4) recommend(path,key,delivery,budget)
  else if (index === 3) showBudget(path,unit,previous)
  else {
    const options = [paths, paths[goal], path?.choices][index]
    for (const value of Object.keys(options)) {
      const button = document.createElement('button')
      button.textContent = value
      button.onclick = () => {
        choices.push(value)
        showStep()
      }
      answers.append(button)
    }
  }
  quiz.scrollTop = 0
  question.focus({preventScroll:true})
}
guide.onclick = () => {
  choices.length = 0
  quiz.showModal()
  showStep()
}
document.querySelector('#closeQuiz').onclick = () => quiz.close()
back.onclick = () => showStep(choices.pop())
function openComparison(event) {
  event.preventDefault()
  if (quiz.open) quiz.close()
  const catalog = document.querySelector('#servicos')
  if (filters[0].getAttribute('aria-pressed') !== 'true') filters[0].click()
  catalog.focus({preventScroll:true})
  catalog.scrollIntoView({block:'start', behavior:scrollMode()})
}
document.querySelector('#catalogQuiz').onclick = openComparison
document.querySelector('.compareNow').onclick = openComparison
const ZAP_ICON = '<svg aria-hidden="true" viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3 21l1.4-5A9.5 9.5 0 1 1 8 20z"/><path fill="currentColor" stroke="none" d="M8 6.8c.6-.3 1.3-.2 1.5.3l1 2.3c.25.6-.9 1.4-1 1.7.7 1.6 2 2.8 3.7 3.4l1.2-1.4c.25-.3.5-.3.9-.1l2.1 1c.6.3.4 1 .1 1.7-.45 1.1-1.9 1.8-3.5 1.4-3.3-.9-6.5-4-7.3-6.8-.4-1.4.2-2.9 1.3-3.5Z"/></svg>'
const WHATSAPP = '5521995367930'
function whatsappLink(lines) {
  return 'https://wa.me/' + WHATSAPP + '?text=' + encodeURIComponent(lines.filter(l => l != null).join('\n'))
}
function schedulingLink(row, extra = []) {
  const service = row.closest('details')
  const label = service.querySelector('summary span:nth-child(2)').textContent
  const title = row.firstElementChild.firstChild.textContent
  const detail = row.querySelector('div small')?.textContent
  const prefix = row.querySelector('strong small') ? 'a partir de ' : ''
  return whatsappLink([
    'Olá, Estúdio SNC! 👋',
    'Vi o site e quero agendar uma sessão.',
    '',
    '*Serviço:* ' + label,
    '*Pacote:* ' + [title, detail].filter(Boolean).join(' · '),
    '*Valor de referência:* ' + prefix + money(row),
    ...extra,
    '',
    'Quais datas e horários vocês têm disponíveis? Obrigado(a)! 🙏'
  ])
}
function recommend(path,key,delivery,budget) {
  const row = packageRow(key)
  const service = row.closest('details')
  const label = service.querySelector('summary span:nth-child(2)').textContent
  const title = row.firstElementChild.firstChild.textContent
  const detail = row.querySelector('div small')?.textContent
  const prefix = row.querySelector('strong small') ? 'a partir de ' : ''
  let price = prefix + money(row)
  let floor = number(row)
  let reason = path.reason
  if (key === 'beauty') {
    price += ' por pessoa e sessão'
    reason += delivery === Object.keys(path.choices)[1] ? ' Reserve 2 horas antes, sem acréscimo pelo babyliss.' : ' Reserve 1 hora antes.'
  }
  if (key === 'clube') reason = 'Você recebe os arquivos editados e cuida das publicações.'
  if (key === 'mensal' || key === 'quinzenal') reason = 'A SNC também planeja o conteúdo e gerencia o feed e os stories.'
  if (key === 'produto') {
    const minimum = packageRow('minimo')
    price += ' · mínimo de ' + money(minimum)
    floor = number(minimum)
    if (delivery === Object.keys(path.choices)[1]) reason = 'Seu produto exige avaliação separada. O valor exibido é a referência para peças padrão.'
  }
  const unit = money(row).split('/')[1]
  const basis = unit === 'h' ? 'uma hora' : unit === 'mês' ? 'um mês' : key === 'beauty' ? 'uma pessoa' : 'o pacote'
  result.replaceChildren()
  function add(tag, text) {
    const node = document.createElement(tag)
    node.textContent = text
    result.append(node)
    return node
  }
  const standalone = ['clube','mensal','quinzenal','provSelf','provAssist','provCompleto']
  const heading = key === 'beauty' ? label : standalone.includes(key) ? title :
    (key.startsWith('exp') ? 'Express' : label) + ' · ' + title
  add('h3', heading)
  add('strong', price)
  add('p', [detail, reason].filter(Boolean).join(detail?.endsWith('.') ? ' ' : ' — '))
  if (budget != null) {
    if (budget < floor) {
      add('p', 'Acima do limite de ' + reais.format(budget) + ' para ' + basis + '. A diferença mínima é de ' +
        (floor - budget).toLocaleString('pt-BR', {style:'currency', currency:'BRL'}) + '.')
      const smaller = Object.values(path.choices).map(packageRow)
        .filter(item => number(item) <= budget)
        .sort((a,b) => number(b) - number(a))[0]
      if (smaller && ['Quantas fotos?', 'Quantas fotos editadas?', 'Quantos vídeos?', 'Qual combinação?', 'Por quanto tempo?', 'Quantos looks?'].includes(path.ask)) {
        const name = smaller.firstElementChild.firstChild.textContent
        const info = smaller.querySelector('div small')?.textContent
        add('p', 'Se puder reduzir o pedido, considere ' + [name,info].filter(Boolean).join(' · ') + ' — ' + prefix + money(smaller) + '.')
      }
    } else {
      add('p', 'Seu limite de ' + reais.format(budget) + ' cobre o valor de referência para ' + basis + '. Confira adicionais e condições abaixo.')
    }
  }
  const [goal, format, delivery2] = choices
  const extra = [
    '*O que preciso:* ' + goal,
    '*Formato:* ' + format,
    '*Escolha:* ' + delivery2,
    '*Meu limite:* ' + (budget == null ? 'sem limite definido' : reais.format(budget) + (unit === 'h' ? ' por hora' : unit === 'mês' ? ' por mês' : ''))
  ]
  const book = add('a', '')
  book.innerHTML = ZAP_ICON + 'Agendar por WhatsApp <span aria-hidden="true">→</span>'
  book.className = 'button'
  book.href = schedulingLink(row, extra)
  book.target = '_blank'
  book.rel = 'noopener'
  const jump = add('button', 'Ver pacote e condições ↓')
  jump.type = 'button'
  jump.className = "conditions"
  jump.onclick = () => {
    quiz.close()
    if (service.closest('.category').hidden) filters[0].click()
    service.open = true
    const summary = service.querySelector('summary')
    summary.focus({preventScroll:true})
    service.scrollIntoView({block:'start', behavior:scrollMode()})
    document.querySelector('.recommended')?.classList.remove('recommended')
    row.classList.add('recommended')
  }
}
guide.hidden = false


// A primeira escolha também aparece na abertura.
const heroQuiz = document.querySelector('#heroQuiz')
const heroAnswers = document.querySelector('#heroAnswers')
if (heroQuiz && heroAnswers) {
  for (const value of Object.keys(paths)) {
    const button = document.createElement('button')
    button.type = 'button'
    button.setAttribute('aria-haspopup', 'dialog')
    button.textContent = value
    button.onclick = () => {
      choices.length = 0
      choices.push(value)
      quiz.showModal()
      showStep()
    }
    heroAnswers.append(button)
  }
  heroQuiz.hidden = false
}

// Compara as linhas do catálogo sem duplicar preços.
const compare = document.querySelector('#compare')
const picks = []
const bar = document.querySelector('#selection')
const info = compare.querySelector('.info')
const rows = document.querySelectorAll('.category .row[id]:not(#pacote-minimo)')
function describe(row) {
  const service = row.closest('details')
  const label = service.querySelector('summary span:nth-child(2)').textContent
  const name = row.firstElementChild.firstChild.textContent
  const price = [...row.querySelector('strong').childNodes].map(n=>n.textContent).join(' ')
  const detail = row.querySelector('div small')?.textContent
  const extras = {
    loc: 'Uso do espaço sem fotógrafo, operador ou edição.',
    exp: 'Individual, um look e um fundo. Inclui direção e tratamento.',
    foto: 'Ensaio com planejamento e direção criativa.',
    video: 'Reels de até 60 s com edição padrão e uma rodada de ajustes.',
    produto: 'Pedido mínimo de ' + money(packageRow('minimo')) + '.',
    beauty: 'Maquiagem e babyliss opcional pelo mesmo valor.',
    online: 'Análise do Instagram e plano de 30 dias em PDF.',
    presencial: 'Análise do Instagram e plano de 30 dias em PDF.',
    influ: 'Valor conforme perfil, entregas, publicações e uso de imagem.'
  }
  const key = row.id.slice(7).replace(/[0-9]/g,'')
  let note = extras[key] || ''
  if (label === 'Foto + vídeo') note = 'Direção e edição. Reels de até 60 s.'
  if (label === 'Produção à distância') note = 'Modelo parceira, direção e edição incluídas.'
  if (label === 'Catálogo de looks') note = 'Modelo à parte. Trocas dentro do horário.'
  if (label === 'Produção prática') note = 'Arquivos brutos, sem edição.'
  if (label === 'Provadores') note = 'Sem modelo, maquiagem ou styling.'
  return {service,label:key==='exp'?'Express':label,name,price,detail,note}
}
function renderPair() {
  info.replaceChildren()
  picks.forEach(row => {
    const {service,label,name,price,detail,note} = describe(row)
    const col = document.createElement('div')
    for (const [tag,value] of [['small',label],['b',name],['strong',price],['p',detail],['p',note]]) {
      if (!value) continue
      const node = document.createElement(tag)
      node.textContent = value
      col.append(node)
    }
    const more = document.createElement('button')
    more.textContent = 'Ver condições ↓'
    more.setAttribute('aria-label','Ver condições de ' + name)
    more.onclick = () => {
      compare.close()
      if (service.closest('.category').hidden) filters[0].click()
      service.open = true
      document.querySelector('.recommended')?.classList.remove('recommended')
      row.classList.add('recommended')
      service.querySelector('summary').focus({preventScroll:true})
      service.scrollIntoView({behavior:scrollMode()})
    }
    col.append(more)
    info.append(col)
  })
}
function refreshSelection() {
  bar.hidden = !picks.length
  document.querySelector('.hint').hidden = !!picks.length
  if (picks.length) {
    const {label,name} = describe(picks[0])
    bar.querySelector('span').textContent = label + ' · ' + name + ' — escolha outro pacote'
  }
  for (const row of rows) {
    const selected = picks.includes(row)
    const button = row.querySelector('.pick')
    button.setAttribute('aria-pressed',selected)
    button.textContent = selected ? '✓ Marcado' : picks.length ? 'Comparar →' : '+ Comparar'
  }
}
for (const row of rows) {
  const button = document.createElement('button')
  const {label,name} = describe(row)
  button.className = 'pick'
  button.setAttribute('aria-label','Comparar ' + label + ' · ' + name)
  button.onclick = () => {
    if (picks.includes(row)) picks.splice(picks.indexOf(row),1)
    else picks.push(row)
    if (picks.length === 2) {
      renderPair()
      compare.showModal()
      compare.scrollTop = 0
    } else refreshSelection()
  }
  const book = document.createElement('button')
  book.className = 'book'
  book.textContent = 'Agendar'
  book.setAttribute('aria-label',book.textContent+' ' + label + ' · ' + name)
  book.onclick = () => window.open(schedulingLink(row), '_blank', 'noopener')
  row.append(button,book)
}
compare.onclose = () => {
  picks.pop()
  refreshSelection()
}
document.querySelector('#closePair').onclick = () => compare.close()
bar.querySelector('button').onclick = () => {
  picks.length = 0
  refreshSelection()
  document.querySelector('#servicos').focus({preventScroll:true})
}
refreshSelection()


// AGENDAMENTO SIMULADO + PIX: desativado por enquanto (agendamento é manual via WhatsApp).
// Para reativar: descomente este bloco e os <script src="agenda/*.js"> no HTML.
/*
// Apenas simulação. Não importa os adaptadores de servidor.
const preview=SNC.mock()
const terms='Cancelamentos pelo mesmo chat. Com pelo menos 48 horas de antecedência, há direito a reembolso após análise da equipe.'

const resume=document.createElement('button')
resume.className='resume'
resume.hidden=true
document.querySelector('.heroQuiz').after(resume)
let currentRequest=null
function stage(title) {
  question.textContent=title
  document.querySelector('#step').textContent='Agendamento · simulação'
  quiz.classList.add('booking')
  if(!quiz.open) quiz.showModal()
  result.hidden=false
  answers.replaceChildren()
  result.replaceChildren()
  back.hidden=false
  quiz.scrollTop=0
  question.focus({preventScroll:true})
}
function line(tag,text,container=result) {
  const node=document.createElement(tag)
  node.textContent=text
  container.append(node)
  return node
}
function action(text,fn,container=result,style='conditions') {
  const button=line('button',text,container)
  button.type='button'
  button.className=style
  button.onclick=fn
  return button
}
function showSchedule(row,fromGuide) {
  const id=row.id.slice(7)
  const {label,name,price,detail}=describe(row)
  back.onclick=()=>fromGuide?showStep():quiz.close()
  if(!Object.hasOwn(SNC.catalog,id)) {
    stage('Vamos combinar?')
    line('h3',label+' · '+name)
    line('strong',price)
    line('p','O valor final ou o tempo de produção depende do projeto. Combine os detalhes no WhatsApp antes do Pix.')
    line('p','Demonstração local. Nenhuma mensagem será enviada.')
    action('Ver conversa simulada',()=>line('p','Olá! Vamos alinhar as referências, a quantidade e a duração para fechar seu orçamento?'),result,'button')
    return
  }
  const plan=SNC.plan(id)
  stage('Escolha um horário')
  line('h3',label+' · '+name)
  line('strong',[price,detail].filter(Boolean).join(' · '))
  line('p','Todos os dias, das 8h às 20h, inclusive. Horário de Brasília.')
  const week=line('div','')
  week.className='week'
  const prev=action('←',()=>{offset-=7;drawWeek()},week,'')
  prev.setAttribute('aria-label','Semana anterior')
  const month=line('b','',week)
  month.setAttribute('aria-live','polite')
  action('→',()=>{offset+=7;drawWeek()},week,'').setAttribute('aria-label','Próxima semana')
  const days=line('div',''),hours=line('div','')
  days.className='days'
  hours.className='hours'
  for (const [node,title] of [[days,'Data'],[hours,'Horário de Brasília']]){
    node.setAttribute('role','group')
    node.setAttribute('aria-label',title)
  }
  const amount=line('p','Sinal de 20% · '+SNC.brl(plan.deposit)+' sobre '+SNC.brl(plan.total)+'.')
  amount.className='quote'
  line('small','Prévia com preço de referência e cliente fictícia. Sem cobrança, reserva ou envio real.')
  const error=line('p','')
  error.setAttribute('role','alert')
  const submit=action('Pré-agendar e gerar Pix →',request,result,'button')
  const [d,m,y]=SNC.date(Date.now()).split('/')
  const midnight=Date.parse(y+'-'+m+'-'+d+'T00:00:00-03:00')
  const dayMS=86400000
  let offset=0,chosen=null
  function drawDay(day,button) {
    chosen=null
    submit.disabled=true
    error.textContent=''
    month.textContent=new Date(day).toLocaleDateString('pt-BR',{timeZone:SNC.zone,month:'long',year:'numeric'})
    for(const other of days.children) other.setAttribute('aria-pressed',other===button)
    hours.replaceChildren()
    for(const time of SNC.starts) {
      const start=day+parseInt(time,10)*3600000
      const slot=action(time,()=>{
        chosen=start
        submit.disabled=false
        for (const other of hours.children) other.setAttribute('aria-pressed',other===slot)
      },hours,'')
      slot.setAttribute('aria-pressed','false')
      slot.disabled=start<=Date.now()+SNC.ttl||!preview.service.free(start,plan.duration)
    }
    if(!hours.querySelector(':enabled'))error.textContent='Sem horários livres neste dia. Escolha outra data.'
  }
  function drawWeek() {
    prev.disabled=offset===0
    days.replaceChildren()
    const selected=offset===0 && midnight+20*3600000<=Date.now()+SNC.ttl?1:0
    for(let i=0;i<7;i++) {
      const day=midnight+(offset+i)*dayMS
      const weekday=new Date(day).toLocaleDateString('pt-BR',{weekday:'short',timeZone:SNC.zone})
      const button=action(weekday.slice(0,3)+'\n'+SNC.date(day).slice(0,2),()=>drawDay(day,button),days,'')
      button.setAttribute('aria-label',SNC.date(day))
    }
    days.children[selected].click()
  }
  drawWeek()
  async function request() {
    submit.disabled=true
    try {
      const r=await preview.service.request({key:crypto.randomUUID(),planId:id,start:chosen,
        name:'Marina',email:'marina@example.invalid',phone:'5500000000000',consent:true})
      currentRequest=r
      resume.hidden=false
      resume.textContent='Retomar pré-agendamento →'
      resume.onclick=()=>showReceipt(r)
      showReceipt(r)
    } catch(e) {error.textContent=e.message; submit.disabled=false}
  }
}
function showReceipt(r,chat=false) {
  const pending=r.state==='pending'
  const title={pending:'Pix pendente',confirmed:'Agendamento confirmado',expired:'Prazo encerrado',review:'Em análise'}
  stage(chat?'WhatsApp · prévia':title[r.state])
  currentRequest=r
  back.onclick=()=>chat?showReceipt(r):quiz.close()
  back.hidden=!chat
  back.textContent='← Voltar'
  line('h3',r.title+' · '+SNC.date(r.start)+' às '+SNC.hour(r.start))
  line('strong','Sinal de 20% · '+SNC.brl(r.deposit)+' de '+SNC.brl(r.total))
  if (pending) {
    const timer=line('p','')
    timer.className='countdown'
    timer.dataset.expires=r.expires
    updateTimer()
  } else {
    if(resume.onclick) resume.textContent='Ver último pré-agendamento →'
    if(r.state==='expired')line('p','O Pix expirou sem pagamento. O horário foi liberado.')
    if(r.state==='review')line('p','Recebemos um evento de pagamento fora das condições esperadas. O horário não está confirmado. A equipe precisa verificar o caso no chat.')
  }
  if (pending && !chat) {
    line('p','O horário fica pré-agendado por 30 minutos. Só o pagamento reconhecido confirma a sessão.')
    const matrix=demoQR(r.code)
    const canvas=line('canvas','')
    canvas.width=canvas.height=198
    canvas.setAttribute('role','img')
    canvas.setAttribute('aria-label','QR de demonstração sem validade bancária')
    const ctx=canvas.getContext('2d')
    ctx.fillStyle='white'
    ctx.fillRect(0,0,198,198)
    ctx.fillStyle='black'
    matrix.forEach((row,y)=>row.forEach((on,x)=>{if(on)ctx.fillRect(24+x*6,24+y*6,6,6)}))
    line('small','Pix fictício · não pagável')
    line('code',r.code)
    action('Continuar no WhatsApp simulado →',()=>showReceipt(r,true),result,'button demoChat')
  } else if (r.state==='confirmed' || chat) {
    const m=r.outbox.find(item=>item.kind===(r.state==='confirmed'?'confirmed':'pending'))
    if(m && r.state!=='expired' && r.state!=='review')line('p',m.text).className='bubble'
  }
  if(pending && chat) {
    const notice=line('details','')
    line('summary','Aviso à equipe · simulado',notice)
    line('p',r.outbox.find(m=>m.kind==='team').text,notice)
    action('Simular pagamento recebido',async()=>{await preview.pay(r);showReceipt(r)},result,'button')
    action('Simular fim dos 30 minutos',async()=>{
      r.expires=Date.now()
      await preview.service.tick()
      showReceipt(r)
    })
  }
  if(r.state==='confirmed'){
    line('p',terms)
    action('Pedir cancelamento no chat',event=>{
      const {eligible}=preview.service.cancellation(r)
      event.currentTarget.disabled=true
      line('p',eligible?'Pedido simulado com antecedência de 48h ou mais. A equipe analisará o cancelamento e o reembolso.':'Pedido simulado com menos de 48h de antecedência. A equipe avaliará o cancelamento.')
      line('small','Nenhum estorno ou cancelamento automático.')
      result.lastElementChild.scrollIntoView({block:'nearest'})
    })
  }
  if(r.state==='expired'){
    action('Escolher outro horário',()=>showSchedule(packageRow(r.planId),false),result,'button')
    action('Simular pagamento tardio',async()=>{await preview.pay(r);showReceipt(r)})
  }
  line('small','Somente demonstração. Dados fictícios mantidos nesta aba até recarregar.')
}
function updateTimer() {
  const node=result.querySelector('.countdown')
  if (!node) return
  const seconds=Math.max(0,Math.ceil((Number(node.dataset.expires)-Date.now())/1000))
  node.textContent='Tempo restante · '+Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0')
}
async function refreshDemo() {
  const r=currentRequest
  if (!r) return
  updateTimer()
  const expired=r.state==='pending' && Date.now()>=r.expires
  if(expired || [...preview.holds.values()].some(h=>h.until<=Date.now())) await preview.service.tick()
  if(expired && quiz.open && result.querySelector('.countdown') && !result.hidden)showReceipt(r)
}
setInterval(refreshDemo,1000)
document.addEventListener('visibilitychange',refreshDemo)
*/
