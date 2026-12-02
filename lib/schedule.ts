export let START='2026-12-01',END='2027-01-31'
export const SUBJ:Record<string,string>={C:'C Programming',DS:'Data Structures',Algo:'Algorithms',DM:'Discrete Mathematics',DBMS:'DBMS',OS:'Operating Systems',CN:'Computer Networks',TOC:'Theory of Computation',CD:'Compiler Design',COA:'COA',DL:'Digital Logic',Math:'Engineering Mathematics',Mixed:'Mixed Revision'}
export const SUBJECTS=['General',...Object.values(SUBJ),'General Aptitude']
// one line per day from Dec 1: aptitude|subject|topic (Jan has no aptitude topic)
const PLAN2=`Number Systems|C|Intro, variables, constants, data types, operators, type conversion, I/O
Percentages|C|if, if-else, nested if, switch
Ratio and Proportion|C|for, while, do-while loops
Averages|C|break, continue, nested loops
Profit and Loss|C|Functions, parameters, return values, recursion basics
Weekly revision|C|Weekly revision, mixed test, analyze mistakes
Time and Work|DS|Arrays and strings
Time, Speed and Distance|DS|Pointers and pointer arithmetic
Simple and Compound Interest|DS|Linked lists
Probability basics|DS|Stacks and queues
Permutations and Combinations|DS|Trees and binary trees
Logical reasoning|DS|BST and tree traversals
Weekly revision|DS|Mixed PYQs, weekly mock test, error analysis
Number series|Algo|Searching and sorting
Coding and decoding|Algo|Time and space complexity
Logical reasoning|Algo|BFS and DFS
Data interpretation|Algo|MST: Prim's and Kruskal's
Verbal ability|Algo|Greedy algorithms
Quantitative aptitude practice|Algo|Dynamic programming basics
Weekly revision|Algo|Algorithm PYQs, weekly mock test
Verbal ability|DM|Sets, relations and functions
Quantitative aptitude|DM|Propositional logic
Logical reasoning|DM|Predicate logic
Data interpretation|DM|Counting and combinatorics
Verbal practice|DBMS|ER model and relational model
Quantitative practice|DBMS|Relational algebra and SQL
Weekly revision|DM + DBMS|PYQs and weekly mock test
|DBMS|Functional dependencies and normalization
|DBMS|Transactions and concurrency control
|OS|Processes, threads and CPU scheduling
Full revision|Mixed|December full revision, mixed test, weak topics, plan January
|OS|Process synchronization and critical sections
|OS|Semaphores, mutexes, classical problems
|OS|Deadlocks and resource allocation
|OS|Memory management and paging
|OS|Virtual memory and page replacement
|CN|Network fundamentals, OSI and TCP/IP
|CN|IP addressing and subnetting, weekly mock
|CN|TCP, UDP and flow control
|CN|Routing algorithms
|TOC|Finite automata, DFA and NFA
|TOC|Regular expressions and languages
|TOC|Context-free grammars and derivations
|TOC|Pushdown automata and CFLs
|TOC|Turing machines, decidability, weekly mock
|CD|Lexical analysis and tokens
|CD|Parsing and syntax analysis
|CD|FIRST, FOLLOW and LL(1)
|CD|LR parsing and intermediate code
|COA|Number representation and computer arithmetic
|COA|Cache memory and memory hierarchy
|DL|Boolean algebra, gates, simplification, weekly mock
|DL|Combinational circuits
|DL|Sequential circuits and flip-flops
|Math|Linear algebra, matrices, determinants
|Math|Probability and statistics
|DM|Graph theory and recurrence relations
|Mixed|Full revision: C, Data Structures, Algorithms
|Mixed|Full revision: DBMS, OS, Computer Networks
|Mixed|Full syllabus mock test 1 and mistake analysis
|Mixed|Full syllabus mock test 2, revise weak topics
|Mixed|Final revision, formulas, error notebook, report`.split('\n')
export let DAYS=PLAN2.length
let days=PLAN2
export const iso=(d:Date)=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`
export const addDays=(s:string,n:number)=>{const t=new Date(s+'T00:00:00');t.setDate(t.getDate()+n);return iso(t)}
export const clamp=(s:string)=>s<START?START:s>END?END:s
export function setPlan(m:number,start:string){days=build(m);START=start;DAYS=days.length;END=addDays(start,DAYS-1)}
export const PLANS=[
 {m:1,name:'1 Month',tag:'Crash course',days:30,desc:'About 4 topics a day, a revision week and a full mock. Best if you already know the basics.'},
 {m:2,name:'2 Months',tag:'Fast track',days:62,desc:'One topic a day with weekly tests and two full mocks at the end.'},
 {m:5,name:'5 Months',tag:'Steady pace',days:150,desc:'Each topic gets 1 to 2 days, then subject-wise revision, PYQs and mocks.'},
 {m:12,name:'1 Year',tag:'Complete prep',days:365,desc:'Beginner friendly. About 3 days per topic, a long revision phase and a mock-test month.'}]
const SYL:[string,string][]=[
['C Programming','Basics, data types, operators and I/O;Conditionals;Loops;Functions and recursion;Arrays and strings;Pointers and memory;Structures and storage classes'],
['Data Structures','Arrays and linked lists;Stacks and queues;Trees and binary trees;BST and traversals;Heaps and priority queues;Hashing;Graph representations'],
['Algorithms','Complexity and asymptotics;Searching and sorting;Divide and conquer;Greedy algorithms;Dynamic programming;BFS and DFS;MST and shortest paths;NP-completeness basics'],
['Discrete Mathematics','Sets, relations and functions;Propositional and predicate logic;Counting and combinatorics;Graph theory;Recurrence relations;Groups and lattices'],
['Engineering Mathematics','Linear algebra;Calculus;Probability;Statistics'],
['DBMS','ER and relational model;Relational algebra;SQL;Functional dependencies and normalization;Transactions and concurrency;Indexing and B-trees'],
['Operating Systems','Processes and threads;CPU scheduling;Process synchronization;Deadlocks;Memory management;Virtual memory;File systems and I/O'],
['Computer Networks','Network models and fundamentals;Data link layer;IP addressing and subnetting;Routing algorithms;TCP, UDP and flow control;Application layer and security'],
['Theory of Computation','Finite automata;Regular languages;CFGs and PDAs;Turing machines and decidability'],
['Compiler Design','Lexical analysis;Parsing: LL and LR;Syntax-directed translation;Code generation and optimization'],
['COA','Number representation;Instructions and addressing;Pipelining;Cache and memory hierarchy;I/O and DMA'],
['Digital Logic','Boolean algebra and K-maps;Combinational circuits;Sequential circuits']]
const T=SYL.flatMap(([s,t])=>t.split(';').map(x=>[s,x] as [string,string]))
const GA=['Number Systems','Percentages','Ratio and Proportion','Averages','Profit and Loss','Time and Work','Time, Speed and Distance','Simple and Compound Interest','Probability basics','Permutations and Combinations','Logical reasoning','Number series','Coding and decoding','Data interpretation','Verbal ability','Reading comprehension','Sentence completion','Seating arrangements','Blood relations','Quantitative practice']
const rng=(i:number,L:number,n:number)=>L>=n?[Math.floor(i*n/L),Math.floor(i*n/L)]:[Math.ceil(i*n/L),Math.ceil((i+1)*n/L)-1]
// phases: 70% learning, 20% subject-wise revision + PYQs, 10% mocks; every 7th day is a weekly test
function build(m:number){
  if(m===2)return PLAN2
  const N=m===1?30:m===5?150:365,a=Math.round(N*.7),b=Math.round(N*.9)
  const wk=(i:number)=>i%7===6&&i<b
  let LA=0,LB=0;for(let i=0;i<b;i++)if(!wk(i)){if(i<a)LA++;else LB++}
  let ia=0,ib=0,g=0;const seen:Record<number,number>={},out:string[]=[]
  for(let i=0;i<N;i++){
    const ga=GA[g++%GA.length]
    if(i>=b){const c=i-b;out.push('Timed aptitude practice|Mixed Revision|'+(i===N-1?'Final revision: formulas, error notebook, weak topics':c%2===0?`Full syllabus mock test ${c/2+1}`:'Mock analysis and weak-topic revision'));continue}
    if(wk(i)){out.push('Weekly aptitude test|Mixed Revision|Weekly revision, mixed test and mistake analysis');continue}
    if(i<a){
      const [lo,hi]=rng(ia++,LA,T.length)
      const sj=T[lo][0]+(T[hi][0]!==T[lo][0]?' + '+T[hi][0]:'')
      let t=T.slice(lo,hi+1).map(x=>x[1]).join('; ')
      if(LA>T.length){seen[lo]=(seen[lo]||0)+1;t+=` (part ${seen[lo]})`}
      out.push(`${ga}|${sj}|${t}`)
    }else{
      const [lo,hi]=rng(ib++,LB,SYL.length),n=SYL.slice(lo,hi+1).map(x=>x[0])
      out.push(`${ga}|${n[0]}|Revision: ${n.join(' + ')}`)
    }
  }
  return out
}
export function planFor(s:string){
  const u=(x:string)=>Date.UTC(+x.slice(0,4),+x.slice(5,7)-1,+x.slice(8))
  const i=Math.round((u(s)-u(START))/864e5)
  if(i<0||i>=days.length)return null
  const [ga,sj,topic]=days[i].split('|')
  const practice=/^(Weekly|Full|Mock|Final)/.test(topic)?'Timed mixed test and mistake analysis':topic.startsWith('Revision: ')?`PYQs and practice: ${topic.slice(10)}`:`Practice questions: ${topic}`
  return [{n:'General Aptitude',m:30,t:ga||'Aptitude practice'},{n:SUBJ[sj]||sj,m:60,t:topic},{n:'GATE PYQs & Practice',m:90,t:practice},{n:'Revision',m:30,t:'Revise previous topics and mistakes'}]
}
