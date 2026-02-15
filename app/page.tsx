'use client'

import { useState, useCallback, useRef, useEffect } from 'react'
import { callAIAgent } from '@/lib/aiAgent'
import { copyToClipboard } from '@/lib/clipboard'
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import { Label } from '@/components/ui/label'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Skeleton } from '@/components/ui/skeleton'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import { Switch } from '@/components/ui/switch'
import {
  FiEdit3,
  FiSearch,
  FiImage,
  FiCopy,
  FiDownload,
  FiRefreshCw,
  FiSend,
  FiCheckCircle,
  FiAlertCircle,
  FiLoader,
  FiTrash2,
  FiTarget,
  FiTrendingUp,
  FiFileText,
  FiHash,
  FiZap,
  FiLayers
} from 'react-icons/fi'
import { HiOutlineSparkles, HiOutlineLightBulb } from 'react-icons/hi'
import { RiTeamLine, RiRobot2Line } from 'react-icons/ri'

// --- Constants ---
const MANAGER_AGENT_ID = '69919cb3cefa6c9b75b68c96'
const CONTENT_WRITER_ID = '69919c9ef3335026d5c47016'
const SEO_ANALYST_ID = '69919c8e3d763184046ef87b'
const GRAPHICS_GENERATOR_ID = '69919c8ecaa3b7ad40e71574'

const AGENTS = [
  { id: MANAGER_AGENT_ID, name: 'Marketing Coordinator', role: 'Orchestrates the full marketing pipeline', icon: RiTeamLine },
  { id: CONTENT_WRITER_ID, name: 'Content Writer', role: 'Creates compelling copy & headlines', icon: FiEdit3 },
  { id: SEO_ANALYST_ID, name: 'SEO Analyst', role: 'Optimizes content for search engines', icon: FiSearch },
  { id: GRAPHICS_GENERATOR_ID, name: 'Graphics Generator', role: 'Creates visual assets & designs', icon: FiImage },
]

const CONTENT_TYPES = ['Blog Post', 'Social Media', 'Email Campaign', 'Ad Copy']
const BRAND_TONES = ['Professional', 'Casual', 'Bold', 'Friendly']

const SAMPLE_FORM = {
  campaignName: 'Summer Tech Sale 2025',
  contentType: 'Social Media',
  targetAudience: 'Young professionals aged 25-35 interested in tech gadgets, early adopters who follow tech trends on social media',
  keyMessages: 'Up to 40% off on premium gadgets, Free express shipping, Limited time offer ending July 31st, Exclusive member perks',
  brandTone: 'Bold',
}

const SAMPLE_RESULT = {
  campaign_summary: 'A high-energy summer campaign targeting tech-savvy millennials with bold messaging about exclusive deals on premium gadgets.',
  content_headline: 'Upgrade Your Summer: Premium Tech at Unbeatable Prices',
  content_output: '**Summer just got a whole lot smarter.**\n\nDive into the season with cutting-edge tech that matches your ambition. From wireless earbuds that keep up with your pace to smart home devices that anticipate your needs, our Summer Tech Sale brings you the best at prices you won\'t believe.\n\n### Why Shop Now?\n\n- **Up to 40% off** on top-rated gadgets\n- **Free express shipping** on all orders\n- **Exclusive member perks** including early access to new arrivals\n- **Limited time** - sale ends July 31st\n\nDon\'t let summer pass without leveling up your tech game.',
  content_cta: 'Shop the Sale Now - Save Up to 40%',
  content_hashtags: '#SummerTechSale #TechDeals #UpgradeYourSummer #SmartLiving #TechLovers #LimitedTimeOffer',
  seo_score: '82',
  seo_keywords: 'summer tech sale, premium gadgets deals, tech discounts 2025, smart home devices sale, wireless earbuds deals',
  seo_meta_title: 'Summer Tech Sale 2025 - Up to 40% Off Premium Gadgets | TechStore',
  seo_meta_description: 'Save up to 40% on premium tech gadgets this summer. Free express shipping, exclusive member perks, and limited time offers on smart home devices, earbuds & more.',
  seo_suggestions: '- Add alt text to all product images with keyword-rich descriptions\n- Include internal links to top product category pages\n- Add structured data markup for product pricing\n- Optimize page load speed by compressing hero images\n- Create a FAQ section targeting long-tail keywords',
  graphics_concept: 'Bold sunset gradient backdrop with dynamic product imagery floating in a 3D space. Vibrant orange-to-coral color scheme with electric blue accents for CTAs.',
  graphics_elements: 'Hero banner with parallax product showcase, animated countdown timer overlay, social proof badges, price slash graphics with before/after styling, mobile-first responsive grid layout',
  overall_status: 'All assets generated successfully. Content is optimized for social media engagement, SEO score exceeds target threshold, and visual concepts are ready for design team execution.',
}

const SAMPLE_IMAGES = [
  { file_url: 'https://placehold.co/800x600/F97316/FFF?text=Summer+Tech+Sale+Banner', name: 'campaign_hero_banner.png', format_type: 'image/png' },
  { file_url: 'https://placehold.co/600x600/FB923C/FFF?text=Social+Media+Post', name: 'social_post_square.png', format_type: 'image/png' },
  { file_url: 'https://placehold.co/1200x628/EA580C/FFF?text=Ad+Creative', name: 'ad_creative_landscape.png', format_type: 'image/png' },
]

// --- Interfaces ---
interface BriefFormData {
  campaignName: string
  contentType: string
  targetAudience: string
  keyMessages: string
  brandTone: string
}

interface CampaignResult {
  campaign_summary: string
  content_output: string
  content_headline: string
  content_cta: string
  content_hashtags: string
  seo_score: string
  seo_keywords: string
  seo_meta_title: string
  seo_meta_description: string
  seo_suggestions: string
  graphics_concept: string
  graphics_elements: string
  overall_status: string
}

interface ArtifactFile {
  file_url: string
  name: string
  format_type: string
}

// --- Markdown Renderer ---
function formatInline(text: string) {
  const parts = text.split(/\*\*(.*?)\*\*/g)
  if (parts.length === 1) return text
  return parts.map((part, i) =>
    i % 2 === 1 ? (
      <strong key={i} className="font-semibold">
        {part}
      </strong>
    ) : (
      part
    )
  )
}

function renderMarkdown(text: string) {
  if (!text) return null
  return (
    <div className="space-y-2">
      {text.split('\n').map((line, i) => {
        if (line.startsWith('### '))
          return (
            <h4 key={i} className="font-semibold text-sm mt-3 mb-1 text-foreground">
              {line.slice(4)}
            </h4>
          )
        if (line.startsWith('## '))
          return (
            <h3 key={i} className="font-semibold text-base mt-3 mb-1 text-foreground">
              {line.slice(3)}
            </h3>
          )
        if (line.startsWith('# '))
          return (
            <h2 key={i} className="font-bold text-lg mt-4 mb-2 text-foreground">
              {line.slice(2)}
            </h2>
          )
        if (line.startsWith('- ') || line.startsWith('* '))
          return (
            <li key={i} className="ml-4 list-disc text-sm text-foreground/90 leading-relaxed">
              {formatInline(line.slice(2))}
            </li>
          )
        if (/^\d+\.\s/.test(line))
          return (
            <li key={i} className="ml-4 list-decimal text-sm text-foreground/90 leading-relaxed">
              {formatInline(line.replace(/^\d+\.\s/, ''))}
            </li>
          )
        if (!line.trim()) return <div key={i} className="h-1" />
        return (
          <p key={i} className="text-sm text-foreground/90 leading-relaxed">
            {formatInline(line)}
          </p>
        )
      })}
    </div>
  )
}

// --- SEO Score Circle ---
function SeoScoreCircle({ score }: { score: number }) {
  const radius = 54
  const circumference = 2 * Math.PI * radius
  const offset = circumference - (score / 100) * circumference
  const color = score >= 70 ? 'hsl(142 76% 36%)' : score >= 40 ? 'hsl(45 93% 47%)' : 'hsl(0 84% 60%)'
  const bgColor = score >= 70 ? 'hsl(142 76% 36% / 0.12)' : score >= 40 ? 'hsl(45 93% 47% / 0.12)' : 'hsl(0 84% 60% / 0.12)'

  return (
    <div className="flex flex-col items-center gap-2">
      <div className="relative w-36 h-36">
        <svg className="w-36 h-36 -rotate-90" viewBox="0 0 120 120">
          <circle cx="60" cy="60" r={radius} fill="none" stroke="hsl(var(--muted))" strokeWidth="8" />
          <circle
            cx="60"
            cy="60"
            r={radius}
            fill="none"
            stroke={color}
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            style={{ transition: 'stroke-dashoffset 1s ease-in-out' }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-3xl font-bold font-serif" style={{ color }}>{score}</span>
          <span className="text-xs text-muted-foreground">/ 100</span>
        </div>
      </div>
      <Badge
        variant="secondary"
        className="text-xs"
        style={{ backgroundColor: bgColor, color }}
      >
        {score >= 70 ? 'Excellent' : score >= 40 ? 'Needs Work' : 'Poor'}
      </Badge>
    </div>
  )
}

// --- Loading Skeleton ---
function ResultsSkeleton() {
  return (
    <div className="space-y-6 p-6">
      <div className="flex items-center gap-3 mb-4">
        <div className="w-8 h-8 rounded-full bg-primary/20 animate-pulse" />
        <div className="space-y-2 flex-1">
          <Skeleton className="h-5 w-3/4" />
          <Skeleton className="h-3 w-1/2" />
        </div>
      </div>
      <Skeleton className="h-8 w-full" />
      <Skeleton className="h-4 w-full" />
      <Skeleton className="h-4 w-5/6" />
      <Skeleton className="h-4 w-4/6" />
      <div className="pt-4 space-y-3">
        <Skeleton className="h-20 w-full rounded-xl" />
        <div className="grid grid-cols-3 gap-3">
          <Skeleton className="h-10 rounded-lg" />
          <Skeleton className="h-10 rounded-lg" />
          <Skeleton className="h-10 rounded-lg" />
        </div>
      </div>
    </div>
  )
}

// --- Loading Progress Steps ---
function LoadingProgress({ step }: { step: number }) {
  const steps = [
    { label: 'Creating content', icon: FiEdit3 },
    { label: 'Optimizing for SEO', icon: FiSearch },
    { label: 'Generating graphics', icon: FiImage },
  ]

  return (
    <div className="flex flex-col items-center gap-8 py-12 px-6">
      <div className="relative">
        <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
          <FiLoader className="w-8 h-8 text-primary animate-spin" />
        </div>
      </div>
      <div className="text-center space-y-2">
        <h3 className="text-lg font-semibold font-serif text-foreground">Marketing Coordinator is orchestrating your team...</h3>
        <p className="text-sm text-muted-foreground">This may take a minute as multiple agents collaborate</p>
      </div>
      <div className="w-full max-w-sm space-y-3">
        {steps.map((s, i) => {
          const StepIcon = s.icon
          const isActive = i === step
          const isDone = i < step
          return (
            <div
              key={i}
              className={`flex items-center gap-3 p-3 rounded-xl transition-all duration-500 ${isActive ? 'bg-primary/10 border border-primary/20' : isDone ? 'bg-muted/50' : 'opacity-40'}`}
            >
              <div className={`w-8 h-8 rounded-full flex items-center justify-center ${isDone ? 'bg-green-500/15 text-green-600' : isActive ? 'bg-primary/15 text-primary' : 'bg-muted text-muted-foreground'}`}>
                {isDone ? <FiCheckCircle className="w-4 h-4" /> : <StepIcon className={`w-4 h-4 ${isActive ? 'animate-pulse' : ''}`} />}
              </div>
              <span className={`text-sm font-medium ${isDone ? 'text-green-600' : isActive ? 'text-foreground' : 'text-muted-foreground'}`}>
                {s.label}{isActive ? '...' : isDone ? ' - Done' : ''}
              </span>
            </div>
          )
        })}
      </div>
    </div>
  )
}

// --- Agent Info Bar ---
function AgentInfoBar({ activeAgentId }: { activeAgentId: string | null }) {
  return (
    <Card className="bg-card/60 backdrop-blur-md border-border/50 shadow-md">
      <CardHeader className="py-4 px-5">
        <div className="flex items-center gap-2">
          <RiRobot2Line className="w-4 h-4 text-primary" />
          <CardTitle className="text-sm font-semibold">Agent Team</CardTitle>
        </div>
      </CardHeader>
      <CardContent className="px-5 pb-4 pt-0">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {AGENTS.map((agent) => {
            const AgentIcon = agent.icon
            const isActive = activeAgentId === agent.id
            return (
              <div
                key={agent.id}
                className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs transition-all duration-300 ${isActive ? 'bg-primary/10 border border-primary/25 shadow-sm' : 'bg-muted/30'}`}
              >
                <div className={`w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 ${isActive ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'}`}>
                  <AgentIcon className="w-3 h-3" />
                </div>
                <div className="min-w-0">
                  <p className={`font-medium truncate ${isActive ? 'text-foreground' : 'text-muted-foreground'}`}>{agent.name}</p>
                  <p className="text-muted-foreground truncate text-[10px] leading-tight">{agent.role}</p>
                </div>
                {isActive && (
                  <div className="ml-auto flex-shrink-0">
                    <div className="w-2 h-2 rounded-full bg-primary animate-pulse" />
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </CardContent>
    </Card>
  )
}

// --- Main Page ---
export default function Page() {
  // Form state
  const [formData, setFormData] = useState<BriefFormData>({
    campaignName: '',
    contentType: '',
    targetAudience: '',
    keyMessages: '',
    brandTone: 'Professional',
  })

  // Results state
  const [result, setResult] = useState<CampaignResult | null>(null)
  const [images, setImages] = useState<ArtifactFile[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [activeTab, setActiveTab] = useState('content')
  const [copied, setCopied] = useState(false)
  const [activeAgentId, setActiveAgentId] = useState<string | null>(null)
  const [showSampleData, setShowSampleData] = useState(false)
  const [loadingStep, setLoadingStep] = useState(0)

  // Refs for loading step animation
  const stepIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const lastBriefRef = useRef<string>('')

  // Cleanup interval on unmount
  useEffect(() => {
    return () => {
      if (stepIntervalRef.current) {
        clearInterval(stepIntervalRef.current)
      }
    }
  }, [])

  // Sample data toggle
  useEffect(() => {
    if (showSampleData) {
      setFormData(SAMPLE_FORM)
      setResult(SAMPLE_RESULT)
      setImages(SAMPLE_IMAGES)
      setError(null)
    } else {
      setFormData({
        campaignName: '',
        contentType: '',
        targetAudience: '',
        keyMessages: '',
        brandTone: 'Professional',
      })
      setResult(null)
      setImages([])
      setError(null)
    }
  }, [showSampleData])

  const buildMessage = useCallback((data: BriefFormData) => {
    return `Campaign Brief:
- Campaign Name: ${data.campaignName}
- Content Type: ${data.contentType}
- Target Audience: ${data.targetAudience}
- Key Messages: ${data.keyMessages}
- Brand Tone: ${data.brandTone}

Please create a complete marketing package including written content, SEO analysis, and visual concepts.`
  }, [])

  const handleGenerate = useCallback(async (briefOverride?: string) => {
    const message = briefOverride || buildMessage(formData)
    lastBriefRef.current = message

    setLoading(true)
    setError(null)
    setResult(null)
    setImages([])
    setActiveAgentId(MANAGER_AGENT_ID)
    setLoadingStep(0)
    setActiveTab('content')

    // Animate loading steps
    let currentStep = 0
    stepIntervalRef.current = setInterval(() => {
      currentStep += 1
      if (currentStep < 3) {
        setLoadingStep(currentStep)
      }
    }, 4000)

    try {
      const res = await callAIAgent(message, MANAGER_AGENT_ID)

      if (stepIntervalRef.current) {
        clearInterval(stepIntervalRef.current)
        stepIntervalRef.current = null
      }

      if (res?.success) {
        const data = res?.response?.result
        setResult({
          campaign_summary: data?.campaign_summary || '',
          content_output: data?.content_output || '',
          content_headline: data?.content_headline || '',
          content_cta: data?.content_cta || '',
          content_hashtags: data?.content_hashtags || '',
          seo_score: data?.seo_score || '',
          seo_keywords: data?.seo_keywords || '',
          seo_meta_title: data?.seo_meta_title || '',
          seo_meta_description: data?.seo_meta_description || '',
          seo_suggestions: data?.seo_suggestions || '',
          graphics_concept: data?.graphics_concept || '',
          graphics_elements: data?.graphics_elements || '',
          overall_status: data?.overall_status || '',
        })

        const artifactFiles = res?.module_outputs?.artifact_files
        if (Array.isArray(artifactFiles)) {
          setImages(artifactFiles)
        }
      } else {
        setError(res?.error || res?.response?.message || 'Generation failed. Please try again.')
      }
    } catch (err) {
      if (stepIntervalRef.current) {
        clearInterval(stepIntervalRef.current)
        stepIntervalRef.current = null
      }
      setError('Network error. Please check your connection and try again.')
    } finally {
      setLoading(false)
      setActiveAgentId(null)
    }
  }, [formData, buildMessage])

  const handleRegenerate = useCallback(() => {
    if (lastBriefRef.current) {
      handleGenerate(lastBriefRef.current)
    }
  }, [handleGenerate])

  const handleNewBrief = useCallback(() => {
    setFormData({
      campaignName: '',
      contentType: '',
      targetAudience: '',
      keyMessages: '',
      brandTone: 'Professional',
    })
    setResult(null)
    setImages([])
    setError(null)
    setShowSampleData(false)
    lastBriefRef.current = ''
    setActiveTab('content')
  }, [])

  const handleCopyContent = useCallback(async () => {
    if (!result) return
    const text = [
      result.content_headline,
      '',
      result.content_output,
      '',
      result.content_cta,
      '',
      result.content_hashtags,
    ].filter(Boolean).join('\n')

    const success = await copyToClipboard(text)
    if (success) {
      setCopied(true)
      setTimeout(() => setCopied(false), 2500)
    }
  }, [result])

  const isFormValid = formData.campaignName.trim() && formData.contentType && formData.targetAudience.trim() && formData.keyMessages.trim()

  const seoScoreNum = parseInt(result?.seo_score || '0', 10) || 0

  const hashtags = result?.content_hashtags
    ? result.content_hashtags.split(/[\s,]+/).filter((t: string) => t.startsWith('#') || t.length > 0).map((t: string) => t.startsWith('#') ? t : `#${t}`)
    : []

  const keywords = result?.seo_keywords
    ? result.seo_keywords.split(/,\s*/).filter(Boolean)
    : []

  const hasResults = result !== null

  return (
    <div
      className="min-h-screen font-sans"
      style={{ background: 'linear-gradient(135deg, hsl(30 50% 97%) 0%, hsl(20 45% 95%) 35%, hsl(40 40% 96%) 70%, hsl(15 35% 97%) 100%)' }}
    >
      {/* Header */}
      <header className="sticky top-0 z-30 backdrop-blur-xl bg-background/70 border-b border-border/50 shadow-sm">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center shadow-lg shadow-primary/20">
              <HiOutlineSparkles className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold font-serif text-foreground tracking-tight" style={{ letterSpacing: '-0.01em' }}>
                Marketing Team Hub
              </h1>
              <p className="text-xs text-muted-foreground" style={{ lineHeight: '1.55' }}>
                AI-powered content creation, SEO optimization, and graphic design
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Label htmlFor="sample-toggle" className="text-xs text-muted-foreground cursor-pointer select-none">Sample Data</Label>
            <Switch
              id="sample-toggle"
              checked={showSampleData}
              onCheckedChange={setShowSampleData}
              disabled={loading}
            />
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-8">
        <div className="flex flex-col lg:flex-row gap-6 lg:gap-8">
          {/* Left Column: Campaign Brief Form */}
          <div className="w-full lg:w-[40%] flex-shrink-0 space-y-6">
            <Card className="bg-card/70 backdrop-blur-md border-border/50 shadow-lg" style={{ borderRadius: 'var(--radius)' }}>
              <CardHeader className="pb-4">
                <div className="flex items-center gap-2">
                  <FiFileText className="w-5 h-5 text-primary" />
                  <CardTitle className="text-lg font-serif font-bold" style={{ letterSpacing: '-0.01em' }}>Campaign Brief</CardTitle>
                </div>
                <CardDescription className="text-sm" style={{ lineHeight: '1.55' }}>
                  Define your marketing campaign and let our AI team create a complete asset package.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-5">
                {/* Campaign Name */}
                <div className="space-y-2">
                  <Label htmlFor="campaign-name" className="text-sm font-medium">Campaign Name</Label>
                  <Input
                    id="campaign-name"
                    placeholder="e.g., Summer Sale 2025"
                    maxLength={100}
                    value={formData.campaignName}
                    onChange={(e) => setFormData(prev => ({ ...prev, campaignName: e.target.value }))}
                    disabled={loading}
                    className="bg-background/60 backdrop-blur-sm"
                    style={{ borderRadius: 'var(--radius)' }}
                  />
                </div>

                {/* Content Type */}
                <div className="space-y-2">
                  <Label className="text-sm font-medium">Content Type</Label>
                  <Select
                    value={formData.contentType}
                    onValueChange={(value) => setFormData(prev => ({ ...prev, contentType: value }))}
                    disabled={loading}
                  >
                    <SelectTrigger className="bg-background/60 backdrop-blur-sm" style={{ borderRadius: 'var(--radius)' }}>
                      <SelectValue placeholder="Select content type" />
                    </SelectTrigger>
                    <SelectContent>
                      {CONTENT_TYPES.map((type) => (
                        <SelectItem key={type} value={type}>{type}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Target Audience */}
                <div className="space-y-2">
                  <Label htmlFor="target-audience" className="text-sm font-medium">Target Audience</Label>
                  <Textarea
                    id="target-audience"
                    placeholder="e.g., Young professionals aged 25-35 interested in tech"
                    value={formData.targetAudience}
                    onChange={(e) => setFormData(prev => ({ ...prev, targetAudience: e.target.value }))}
                    disabled={loading}
                    rows={3}
                    className="bg-background/60 backdrop-blur-sm resize-none"
                    style={{ borderRadius: 'var(--radius)' }}
                  />
                </div>

                {/* Key Messages */}
                <div className="space-y-2">
                  <Label htmlFor="key-messages" className="text-sm font-medium">Key Messages</Label>
                  <Textarea
                    id="key-messages"
                    placeholder="e.g., Affordable pricing, Premium quality, Limited time offer"
                    value={formData.keyMessages}
                    onChange={(e) => setFormData(prev => ({ ...prev, keyMessages: e.target.value }))}
                    disabled={loading}
                    rows={3}
                    className="bg-background/60 backdrop-blur-sm resize-none"
                    style={{ borderRadius: 'var(--radius)' }}
                  />
                </div>

                {/* Brand Tone */}
                <div className="space-y-3">
                  <Label className="text-sm font-medium">Brand Tone</Label>
                  <RadioGroup
                    value={formData.brandTone}
                    onValueChange={(value) => setFormData(prev => ({ ...prev, brandTone: value }))}
                    className="grid grid-cols-2 gap-2"
                    disabled={loading}
                  >
                    {BRAND_TONES.map((tone) => (
                      <div key={tone} className="flex items-center gap-2 p-2.5 rounded-lg border border-border/60 bg-background/40 hover:bg-background/70 transition-colors cursor-pointer">
                        <RadioGroupItem value={tone} id={`tone-${tone}`} />
                        <Label htmlFor={`tone-${tone}`} className="text-sm cursor-pointer font-normal">{tone}</Label>
                      </div>
                    ))}
                  </RadioGroup>
                </div>
              </CardContent>
              <CardFooter className="flex flex-col gap-3 pt-2">
                <Button
                  className="w-full gap-2 font-semibold shadow-lg shadow-primary/25 h-11 text-sm"
                  style={{ borderRadius: 'var(--radius)' }}
                  disabled={loading || !isFormValid}
                  onClick={() => handleGenerate()}
                >
                  {loading ? (
                    <>
                      <FiLoader className="w-4 h-4 animate-spin" />
                      Generating...
                    </>
                  ) : (
                    <>
                      <FiSend className="w-4 h-4" />
                      Generate Assets
                    </>
                  )}
                </Button>
                {hasResults && !loading && (
                  <div className="flex gap-2 w-full">
                    <Button
                      variant="outline"
                      className="flex-1 gap-2 text-xs h-9"
                      style={{ borderRadius: 'var(--radius)' }}
                      onClick={handleRegenerate}
                    >
                      <FiRefreshCw className="w-3.5 h-3.5" />
                      Regenerate
                    </Button>
                    <Button
                      variant="ghost"
                      className="flex-1 gap-2 text-xs h-9"
                      style={{ borderRadius: 'var(--radius)' }}
                      onClick={handleNewBrief}
                    >
                      <FiTrash2 className="w-3.5 h-3.5" />
                      New Brief
                    </Button>
                  </div>
                )}
              </CardFooter>
            </Card>

            {/* Agent Info Bar */}
            <AgentInfoBar activeAgentId={activeAgentId} />
          </div>

          {/* Right Column: Results Panel */}
          <div className="w-full lg:w-[60%]">
            <Card className="bg-card/70 backdrop-blur-md border-border/50 shadow-lg min-h-[600px]" style={{ borderRadius: 'var(--radius)' }}>
              {/* Error State */}
              {error && (
                <div className="p-6">
                  <div className="flex items-start gap-3 p-4 rounded-xl bg-destructive/10 border border-destructive/20">
                    <FiAlertCircle className="w-5 h-5 text-destructive flex-shrink-0 mt-0.5" />
                    <div className="space-y-2 flex-1">
                      <p className="text-sm font-medium text-destructive">Generation Failed</p>
                      <p className="text-xs text-destructive/80">{error}</p>
                      <Button
                        size="sm"
                        variant="outline"
                        className="mt-2 gap-1.5 text-xs h-8 border-destructive/30 text-destructive hover:bg-destructive/10"
                        style={{ borderRadius: 'var(--radius)' }}
                        onClick={handleRegenerate}
                      >
                        <FiRefreshCw className="w-3 h-3" />
                        Retry
                      </Button>
                    </div>
                  </div>
                </div>
              )}

              {/* Loading State */}
              {loading && (
                <LoadingProgress step={loadingStep} />
              )}

              {/* Empty State */}
              {!loading && !hasResults && !error && (
                <div className="flex flex-col items-center justify-center py-20 px-6 text-center">
                  <div className="w-20 h-20 rounded-2xl bg-primary/10 flex items-center justify-center mb-6">
                    <HiOutlineLightBulb className="w-10 h-10 text-primary/60" />
                  </div>
                  <h3 className="text-lg font-semibold font-serif text-foreground mb-2">Ready to create your marketing package</h3>
                  <p className="text-sm text-muted-foreground max-w-md" style={{ lineHeight: '1.55' }}>
                    Fill in your campaign brief and click Generate Assets to create your complete marketing package including written content, SEO analysis, and graphic concepts.
                  </p>
                  <div className="flex items-center gap-6 mt-8 text-xs text-muted-foreground">
                    <div className="flex items-center gap-1.5">
                      <FiEdit3 className="w-3.5 h-3.5" />
                      <span>Content</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <FiSearch className="w-3.5 h-3.5" />
                      <span>SEO</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <FiImage className="w-3.5 h-3.5" />
                      <span>Graphics</span>
                    </div>
                  </div>
                </div>
              )}

              {/* Results */}
              {!loading && hasResults && !error && (
                <div>
                  {/* Campaign Summary Banner */}
                  {result?.campaign_summary && (
                    <div className="px-6 pt-5 pb-3">
                      <div className="flex items-start gap-3 p-4 rounded-xl bg-primary/5 border border-primary/15">
                        <FiTarget className="w-4 h-4 text-primary flex-shrink-0 mt-0.5" />
                        <div>
                          <p className="text-xs font-semibold text-primary mb-1">Campaign Summary</p>
                          <p className="text-sm text-foreground/80" style={{ lineHeight: '1.55' }}>{result.campaign_summary}</p>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Overall Status */}
                  {result?.overall_status && (
                    <div className="px-6 pb-2">
                      <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-green-500/8 border border-green-500/15">
                        <FiCheckCircle className="w-3.5 h-3.5 text-green-600 flex-shrink-0" />
                        <p className="text-xs text-green-700" style={{ lineHeight: '1.55' }}>{result.overall_status}</p>
                      </div>
                    </div>
                  )}

                  <Tabs value={activeTab} onValueChange={setActiveTab} className="px-6 pb-6">
                    <TabsList className="w-full grid grid-cols-3 h-11 mt-2" style={{ borderRadius: 'var(--radius)' }}>
                      <TabsTrigger value="content" className="gap-1.5 text-xs font-medium" style={{ borderRadius: 'calc(var(--radius) - 4px)' }}>
                        <FiEdit3 className="w-3.5 h-3.5" />
                        Content
                      </TabsTrigger>
                      <TabsTrigger value="seo" className="gap-1.5 text-xs font-medium" style={{ borderRadius: 'calc(var(--radius) - 4px)' }}>
                        <FiSearch className="w-3.5 h-3.5" />
                        SEO Analysis
                      </TabsTrigger>
                      <TabsTrigger value="graphics" className="gap-1.5 text-xs font-medium" style={{ borderRadius: 'calc(var(--radius) - 4px)' }}>
                        <FiImage className="w-3.5 h-3.5" />
                        Graphics
                      </TabsTrigger>
                    </TabsList>

                    {/* Content Tab */}
                    <TabsContent value="content" className="mt-5 space-y-5">
                      <ScrollArea className="max-h-[600px]">
                        <div className="space-y-5 pr-2">
                          {/* Headline */}
                          {result?.content_headline && (
                            <div>
                              <h2 className="text-xl font-bold font-serif text-foreground" style={{ letterSpacing: '-0.01em', lineHeight: '1.3' }}>
                                {result.content_headline}
                              </h2>
                            </div>
                          )}

                          <Separator className="bg-border/50" />

                          {/* Body Content */}
                          {result?.content_output && (
                            <div className="prose-sm">
                              {renderMarkdown(result.content_output)}
                            </div>
                          )}

                          {/* Call to Action */}
                          {result?.content_cta && (
                            <div className="p-4 rounded-xl bg-gradient-to-r from-primary/10 to-accent/10 border border-primary/15">
                              <div className="flex items-center gap-2 mb-1.5">
                                <FiZap className="w-4 h-4 text-primary" />
                                <span className="text-xs font-semibold text-primary uppercase tracking-wide">Call to Action</span>
                              </div>
                              <p className="text-sm font-semibold text-foreground">{result.content_cta}</p>
                            </div>
                          )}

                          {/* Hashtags */}
                          {hashtags.length > 0 && (
                            <div className="space-y-2">
                              <div className="flex items-center gap-1.5">
                                <FiHash className="w-3.5 h-3.5 text-muted-foreground" />
                                <span className="text-xs font-medium text-muted-foreground">Hashtags</span>
                              </div>
                              <div className="flex flex-wrap gap-1.5">
                                {hashtags.map((tag, i) => (
                                  <Badge key={i} variant="secondary" className="text-xs font-normal py-1 px-2.5">
                                    {tag}
                                  </Badge>
                                ))}
                              </div>
                            </div>
                          )}

                          {/* Copy Button */}
                          <div className="pt-2">
                            <Button
                              variant="outline"
                              size="sm"
                              className="gap-2 text-xs h-9"
                              style={{ borderRadius: 'var(--radius)' }}
                              onClick={handleCopyContent}
                            >
                              {copied ? (
                                <>
                                  <FiCheckCircle className="w-3.5 h-3.5 text-green-600" />
                                  Copied!
                                </>
                              ) : (
                                <>
                                  <FiCopy className="w-3.5 h-3.5" />
                                  Copy Content
                                </>
                              )}
                            </Button>
                          </div>
                        </div>
                      </ScrollArea>
                    </TabsContent>

                    {/* SEO Tab */}
                    <TabsContent value="seo" className="mt-5 space-y-5">
                      <ScrollArea className="max-h-[600px]">
                        <div className="space-y-5 pr-2">
                          {/* Score + Meta side by side */}
                          <div className="flex flex-col sm:flex-row gap-5">
                            {/* SEO Score */}
                            <div className="flex-shrink-0">
                              <Card className="bg-background/50 border-border/40 shadow-sm p-5" style={{ borderRadius: 'var(--radius)' }}>
                                <p className="text-xs font-semibold text-center text-muted-foreground mb-3 uppercase tracking-wide">SEO Score</p>
                                <SeoScoreCircle score={seoScoreNum} />
                              </Card>
                            </div>

                            {/* Meta Info */}
                            <div className="flex-1 space-y-4">
                              {result?.seo_meta_title && (
                                <div className="space-y-1.5">
                                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Meta Title</p>
                                  <div className="p-3 rounded-lg bg-background/50 border border-border/40">
                                    <p className="text-sm text-foreground font-medium">{result.seo_meta_title}</p>
                                    <p className="text-xs text-muted-foreground mt-1">{(result.seo_meta_title || '').length} / 60 characters</p>
                                  </div>
                                </div>
                              )}
                              {result?.seo_meta_description && (
                                <div className="space-y-1.5">
                                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Meta Description</p>
                                  <div className="p-3 rounded-lg bg-background/50 border border-border/40">
                                    <p className="text-sm text-foreground/90" style={{ lineHeight: '1.55' }}>{result.seo_meta_description}</p>
                                    <p className="text-xs text-muted-foreground mt-1">{(result.seo_meta_description || '').length} / 160 characters</p>
                                  </div>
                                </div>
                              )}
                            </div>
                          </div>

                          {/* Keywords */}
                          {keywords.length > 0 && (
                            <div className="space-y-2">
                              <div className="flex items-center gap-1.5">
                                <FiTarget className="w-3.5 h-3.5 text-muted-foreground" />
                                <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Target Keywords</span>
                              </div>
                              <div className="flex flex-wrap gap-1.5">
                                {keywords.map((kw, i) => (
                                  <Badge key={i} variant="outline" className="text-xs font-normal py-1 px-2.5">
                                    {kw.trim()}
                                  </Badge>
                                ))}
                              </div>
                            </div>
                          )}

                          {/* Improvement Suggestions */}
                          {result?.seo_suggestions && (
                            <div className="space-y-2">
                              <div className="flex items-center gap-1.5">
                                <FiTrendingUp className="w-3.5 h-3.5 text-muted-foreground" />
                                <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Improvement Suggestions</span>
                              </div>
                              <Card className="bg-background/50 border-border/40 shadow-sm p-4" style={{ borderRadius: 'var(--radius)' }}>
                                {renderMarkdown(result.seo_suggestions)}
                              </Card>
                            </div>
                          )}
                        </div>
                      </ScrollArea>
                    </TabsContent>

                    {/* Graphics Tab */}
                    <TabsContent value="graphics" className="mt-5 space-y-5">
                      <ScrollArea className="max-h-[600px]">
                        <div className="space-y-5 pr-2">
                          {/* Image Gallery */}
                          {images.length > 0 && (
                            <div className="space-y-3">
                              <div className="flex items-center gap-1.5">
                                <FiImage className="w-3.5 h-3.5 text-muted-foreground" />
                                <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Generated Assets</span>
                              </div>
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                {images.map((img, i) => (
                                  <Card key={i} className="overflow-hidden group bg-background/50 border-border/40 shadow-sm hover:shadow-md transition-all duration-300" style={{ borderRadius: 'var(--radius)' }}>
                                    <div className="relative aspect-video bg-muted overflow-hidden">
                                      <img
                                        src={img?.file_url || ''}
                                        alt={img?.name || `Asset ${i + 1}`}
                                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                                        onError={(e) => {
                                          const target = e.target as HTMLImageElement
                                          target.style.display = 'none'
                                        }}
                                      />
                                    </div>
                                    <div className="p-3 flex items-center justify-between">
                                      <div className="min-w-0">
                                        <p className="text-xs font-medium text-foreground truncate">{img?.name || `Asset ${i + 1}`}</p>
                                        <p className="text-[10px] text-muted-foreground">{img?.format_type || 'image'}</p>
                                      </div>
                                      {img?.file_url && (
                                        <a
                                          href={img.file_url}
                                          target="_blank"
                                          rel="noopener noreferrer"
                                          className="flex-shrink-0"
                                        >
                                          <Button variant="ghost" size="sm" className="gap-1.5 text-xs h-8">
                                            <FiDownload className="w-3.5 h-3.5" />
                                            Download
                                          </Button>
                                        </a>
                                      )}
                                    </div>
                                  </Card>
                                ))}
                              </div>
                            </div>
                          )}

                          {/* No images fallback */}
                          {images.length === 0 && !result?.graphics_concept && !result?.graphics_elements && (
                            <div className="text-center py-12">
                              <div className="w-14 h-14 rounded-xl bg-muted/60 flex items-center justify-center mx-auto mb-4">
                                <FiImage className="w-7 h-7 text-muted-foreground/50" />
                              </div>
                              <p className="text-sm text-muted-foreground">No graphic assets were generated for this campaign.</p>
                            </div>
                          )}

                          {/* Graphics Concept */}
                          {result?.graphics_concept && (
                            <div className="space-y-2">
                              <div className="flex items-center gap-1.5">
                                <HiOutlineLightBulb className="w-3.5 h-3.5 text-muted-foreground" />
                                <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Visual Concept</span>
                              </div>
                              <Card className="bg-background/50 border-border/40 shadow-sm p-4" style={{ borderRadius: 'var(--radius)' }}>
                                {renderMarkdown(result.graphics_concept)}
                              </Card>
                            </div>
                          )}

                          {/* Design Elements */}
                          {result?.graphics_elements && (
                            <div className="space-y-2">
                              <div className="flex items-center gap-1.5">
                                <FiLayers className="w-3.5 h-3.5 text-muted-foreground" />
                                <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Design Elements</span>
                              </div>
                              <Card className="bg-background/50 border-border/40 shadow-sm p-4" style={{ borderRadius: 'var(--radius)' }}>
                                {renderMarkdown(result.graphics_elements)}
                              </Card>
                            </div>
                          )}
                        </div>
                      </ScrollArea>
                    </TabsContent>
                  </Tabs>
                </div>
              )}
            </Card>
          </div>
        </div>
      </main>
    </div>
  )
}
