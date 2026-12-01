export const START='2026-12-01',END='2027-01-31'
export const SUBJ:Record<string,string>={C:'C Programming',DS:'Data Structures',Algo:'Algorithms',DM:'Discrete Mathematics',DBMS:'DBMS',OS:'Operating Systems',CN:'Computer Networks',TOC:'Theory of Computation',CD:'Compiler Design',COA:'COA',DL:'Digital Logic',Math:'Engineering Mathematics',Mixed:'Mixed Revision'}
export const SUBJECTS=['General',...Object.values(SUBJ),'General Aptitude']
// one line per day from Dec 1: aptitude|subject|topic (Jan has no aptitude topic)
const D=`Number Systems|C|Intro, variables, constants, data types, operators, type conversion, I/O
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
export const DAYS=D.length
export const iso=(d:Date)=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`
export const addDays=(s:string,n:number)=>{const t=new Date(s+'T00:00:00');t.setDate(t.getDate()+n);return iso(t)}
export const clamp=(s:string)=>s<START?START:s>END?END:s
export function planFor(s:string){
  const i=Math.round((Date.UTC(+s.slice(0,4),+s.slice(5,7)-1,+s.slice(8))-Date.UTC(2026,11,1))/864e5)
  if(i<0||i>=D.length)return null
  const [ga,sj,topic]=D[i].split('|')
  return [{n:'General Aptitude',m:30,t:ga||'Aptitude practice'},{n:SUBJ[sj]||sj,m:60,t:topic},
   {n:'GATE PYQs & Practice',m:90,t:`Practice questions: ${topic}`},{n:'Revision',m:30,t:'Revise previous topics and mistakes'}]
}
