import type {Config} from 'tailwindcss'
const ac=(n:number)=>`rgb(var(--c${n}) / <alpha-value>)`
export default {darkMode:'class',content:['./app/**/*.{ts,tsx}','./components/**/*.{ts,tsx}'],theme:{extend:{colors:{cyan:{300:ac(300),400:ac(400),500:ac(500)}}}},plugins:[]} satisfies Config
