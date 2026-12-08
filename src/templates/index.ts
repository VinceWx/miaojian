import type { Block, ExpItem, ListItem, Resume, Section, StyleConfig } from '../types/resume'
import { DEFAULT_STYLE, applyDensity } from '../theme/themes'
import { uid } from '../utils/factory'
import { mdToHtml } from '../utils/inline'

export interface ResumeTemplate {
  id: string
  name: string
  desc: string
  tags: string[]
  style: StyleConfig
  /** 生成一份带占位内容的空白简历 */
  build: (name?: string) => Resume
}

/* ------------------------------ 构造助手 ------------------------------ */

const li = (text: string, children: ListItem[] = []): ListItem => ({ id: uid('li'), text: mdToHtml(text), children })

const list = (items: ListItem[]): Block => ({ id: uid('blk'), type: 'list', items })

const blockTitle = (text: string): Block => ({ id: uid('blk'), type: 'blockTitle', text: mdToHtml(text), link: null })

const exp = (chips: any[], blocks: Block[]): ExpItem => ({
  id: uid('exp'),
  kind: 'exp',
  header: { chips },
  blocks
})

const brand = (text: string, color = '#ff2c55', iconKey = 'douyin') => ({
  id: uid('chip'),
  type: 'brand' as const,
  text,
  color,
  icon: { key: iconKey }
})
const tag = (text: string, tone: 'gray' | 'blue' = 'gray') => ({ id: uid('chip'), type: 'tag' as const, text, tone })
const date = (text: string) => ({ id: uid('chip'), type: 'text' as const, text })
const link = (text: string, url: string) => ({ id: uid('chip'), type: 'link' as const, text, url })
const badge = (left: string, right: string) => ({ id: uid('chip'), type: 'badge' as const, left, right })

/* ------------------------------ 阿酥风格模板 ------------------------------ */

function buildAsu(name = '我的简历'): Resume {
  const style = applyDensity({ ...DEFAULT_STYLE, themeId: 'asu', fontFamily: 'system', overrides: {} }, 'compact')

  const sections: Section[] = [
    {
      id: uid('sec'),
      title: '实习经历',
      children: [
        list([
          li(
            '**一句话亮点：**用一句可量化的话概括你在实习期间最有代表性的产出（例：主导 X 项目从 0 到 1，效率提升 40%）。'
          )
        ]),
        exp(
          [link('github.com/你的项目', 'https://github.com/'), badge('stars 1k', 'forks 100')],
          [
            list([
              li('**项目简介：**一句话说清项目是什么、解决什么问题、技术栈与规模。'),
              li('**我的职责：**作为核心作者之一，主导了以下工作', [
                li('**架构升级：**描述你做的架构改动，以及为什么这么改。'),
                li('**核心链路：**拆成 2-3 个子项，每项写清「做法 + 结果」。', [
                  li('**子模块 A：**具体实现与关键取舍。'),
                  li('**子模块 B：**具体实现与关键取舍。')
                ]),
                li('**工程化：**测试、监控、部署、文档等配套建设。')
              ]),
              li('**成果与指标：**用数字说话（通过率、耗时、成本、覆盖率等）。')
            ])
          ]
        ),
        exp(
          [brand('公司名称'), tag('部门/方向'), tag('岗位', 'blue'), date('— 2025.12 - 2026.4')],
          [
            blockTitle('项目 A | 一句话副标题说明技术方案'),
            list([
              li('**背景与目标：**', [
                li('现状问题是什么，为什么要做。'),
                li('目标是什么，用什么指标衡量。')
              ]),
              li('**我的职责：**项目 owner，从 0 到 1 设计并落地以下链路（CLI：`run` → `export`）：', [
                li('**模块一：**做法与关键设计。'),
                li('**模块二：**做法与关键设计，**指标：**量化结果。'),
                li('**模块三：**做法与关键设计。')
              ])
            ]),
            blockTitle('项目 B | 一句话副标题说明技术方案'),
            list([
              li('**背景与目标：**', [li('现状问题与目标。')]),
              li('**我的职责：**从 0 到 1 设计并落地以下链路：', [
                li('**模块一：**做法与关键设计。'),
                li('**模块二：**做法与关键设计，**指标：**量化结果。')
              ])
            ])
          ]
        )
      ]
    },
    {
      id: uid('sec'),
      title: '开源项目 & 竞赛',
      children: [
        blockTitle('个人项目 / 开源贡献 / 竞赛获奖'),
        list([
          li('**项目名称**', [
            li('**背景：**项目是什么，面向谁，解决什么问题。'),
            li('**产品与链路：**前端 / 后端 / AI 链路分别怎么做的。'),
            li('**数据与指标：**注册用户、付费用户、月活、转化率等。'),
            li('**我的职责：**你负责的部分。')
          ]),
          li('**开源：**持续贡献的社区与项目，获得的称号与奖项。'),
          li('**竞赛：**参赛作品与获奖情况。')
        ])
      ]
    },
    {
      id: uid('sec'),
      title: '教育背景 & 技能',
      children: [
        list([
          li('**学校名称** · 专业 · 学历 · 时间'),
          li('**技能：**语言 / 框架 / 工具 / 证书，按熟练度排序。')
        ])
      ]
    }
  ]

  return {
    id: uid('resume'),
    name,
    updatedAt: new Date().toISOString(),
    style,
    header: {
      title: name,
      rows: [
        { id: uid('row'), icon: { key: 'github' }, link: { text: 'github.com/你的账号', url: 'https://github.com/' }, text: '| 一句话个人定位' },
        { id: uid('row'), icon: { key: 'email' }, text: 'you@example.com' },
        { id: uid('row'), icon: { key: 'phone' }, text: '138-0000-0000' },
        { id: uid('row'), icon: { key: 'school' }, text: '学校 · 专业 · 2023 - 2027' }
      ]
    },
    sections
  }
}

/* ------------------------------ 注册表 ------------------------------ */

export const TEMPLATES: ResumeTemplate[] = [
  {
    id: 'asu',
    name: '阿酥风格 · 高密度技术简历',
    desc: '提炼自阿酥原版简历：彩色公司标签 + 蓝边项目小标题 + 三级嵌套列表，信息密度高，2 页可容纳大量项目细节。',
    tags: ['单栏', '高密度', '技术/算法', '2 页'],
    style: applyDensity({ ...DEFAULT_STYLE, themeId: 'asu', overrides: {} }, 'compact'),
    build: buildAsu
  }
]

export function getTemplate(id: string): ResumeTemplate | undefined {
  return TEMPLATES.find((t) => t.id === id)
}
