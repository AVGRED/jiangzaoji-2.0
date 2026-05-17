import { ref, computed } from 'vue'

export interface QuizQuestion {
  id: string
  q: string
  options: string[]
  answer: number
  explanation: string
  category: string
}

const questions: QuizQuestion[] = [
  // 陶瓷
  { id: 'q01', q: '青花瓷使用的蓝色颜料主要成分是什么？', options: ['氧化钴', '氧化铁', '氧化铜', '氧化锰'], answer: 0, explanation: '青花瓷以天然钴料为着色剂，高温烧制后呈现独特的蓝色。', category: '陶瓷' },
  { id: 'q02', q: '景德镇被誉为中国的什么？', options: ['瓷都', '陶都', '玉都', '绣都'], answer: 0, explanation: '景德镇是世界闻名的"瓷都"，制瓷历史超过1700年。', category: '陶瓷' },
  { id: 'q03', q: '紫砂壶的原料紫砂泥产自哪个地区？', options: ['江西景德镇', '江苏宜兴', '浙江龙泉', '福建德化'], answer: 1, explanation: '紫砂泥仅产于江苏宜兴丁蜀镇，因此紫砂壶又名"宜兴紫砂壶"。', category: '紫砂' },
  { id: 'q04', q: '唐三彩的主要颜色是哪三种？', options: ['红绿蓝', '黄绿白', '青白紫', '黑黄红'], answer: 1, explanation: '唐三彩以黄、绿、白三色为主，是盛行于唐代的低温釉陶器。', category: '陶瓷' },

  // 刺绣
  { id: 'q05', q: '中国四大名绣不包括以下哪个？', options: ['苏绣', '湘绣', '蜀绣', '杭绣'], answer: 3, explanation: '中国四大名绣为苏绣、湘绣、粤绣、蜀绣，杭绣不在其中。', category: '刺绣' },
  { id: 'q06', q: '苏绣的发源地是什么地方？', options: ['江苏苏州', '江苏南京', '浙江杭州', '四川成都'], answer: 0, explanation: '苏绣是苏州地区刺绣产品的总称，发源地在苏州吴县一带。', category: '刺绣' },
  { id: 'q07', q: '苏绣最核心的八字要诀是什么？', options: ['平齐细密匀顺和光', '细巧精妙轻灵秀雅', '柔顺飘逸清雅淡丽', '严谨工整精致细腻'], answer: 0, explanation: '苏绣以"平、齐、细、密、匀、顺、和、光"八字为要诀。', category: '刺绣' },

  // 木雕
  { id: 'q08', q: '中国四大木雕之首是哪个？', options: ['东阳木雕', '黄杨木雕', '龙眼木雕', '金漆木雕'], answer: 0, explanation: '东阳木雕是中国四大木雕之首，以平面浮雕见长，具有一千多年历史。', category: '木雕' },
  { id: 'q09', q: '东阳木雕产自哪个省份？', options: ['江苏', '浙江', '福建', '广东'], answer: 1, explanation: '东阳木雕产自浙江省东阳市，是国家级非物质文化遗产。', category: '木雕' },

  // 景泰蓝
  { id: 'q10', q: '景泰蓝的正式名称是什么？', options: ['铜胎掐丝珐琅', '金银错', '七宝烧', '烧蓝'], answer: 0, explanation: '景泰蓝学名"铜胎掐丝珐琅"，是在铜胎上用铜丝掐出花纹后填釉烧制而成的工艺。', category: '景泰蓝' },
  { id: 'q11', q: '景泰蓝工艺在哪个朝代最为盛行？', options: ['元代', '明代景泰年间', '清代乾隆年间', '宋代'], answer: 1, explanation: '明代景泰年间（1450-1456年）是景泰蓝制作的鼎盛时期，因此得名"景泰蓝"。', category: '景泰蓝' },

  // 织锦
  { id: 'q12', q: '被誉为"寸锦寸金"的传统工艺是什么？', options: ['云锦', '蜀锦', '宋锦', '壮锦'], answer: 0, explanation: '南京云锦因织造工艺极其复杂，一天只能织出几厘米，故有"寸锦寸金"之说。', category: '织锦' },
  { id: 'q13', q: '蜀锦的发源地是哪个城市？', options: ['重庆', '成都', '西安', '昆明'], answer: 0, explanation: '实际上蜀锦发源于四川成都，是汉至三国时期蜀郡所产特色锦。', category: '织锦' },

  // 其他
  { id: 'q14', q: '中国剪纸艺术被列入什么名录？', options: ['世界记忆名录', '人类非物质文化遗产代表作名录', '世界文化遗产名录', '国家级自然遗产名录'], answer: 1, explanation: '中国剪纸于2009年被列入联合国教科文组织人类非物质文化遗产代表作名录。', category: '剪纸' },
  { id: 'q15', q: '2006年，国务院公布了第几批国家级非物质文化遗产名录？', options: ['第一批', '第二批', '第三批', '第四批'], answer: 0, explanation: '2006年，国务院公布了第一批国家级非物质文化遗产名录，共518项。', category: '其他' },
]

const SCORE_KEY = 'jiangzaoji-quiz-score'

export function useQuiz(category?: string) {
  const currentIndex = ref(0)
  const answered = ref(false)
  const correct = ref(false)
  const totalScore = ref(parseInt(localStorage.getItem(SCORE_KEY) || '0', 10))
  const showScoreAnim = ref(false)

  // 根据品类筛选题目，默认全部
  const pool = computed(() => {
    if (category) {
      const matched = questions.filter(q => q.category === category)
      return matched.length > 0 ? matched : questions
    }
    return questions
  })

  const currentQuestion = computed(() => pool.value[currentIndex.value])

  const progress = computed(() => ({
    current: currentIndex.value + 1,
    total: pool.value.length,
  }))

  const answer = (optionIndex: number) => {
    if (answered.value) return
    answered.value = true
    correct.value = optionIndex === currentQuestion.value.answer

    if (correct.value) {
      totalScore.value += 10
      localStorage.setItem(SCORE_KEY, String(totalScore.value))
      showScoreAnim.value = true
      setTimeout(() => showScoreAnim.value = false, 2000)
    }
  }

  const nextQuestion = () => {
    currentIndex.value = (currentIndex.value + 1) % pool.value.length
    answered.value = false
    correct.value = false
  }

  const reset = () => {
    currentIndex.value = 0
    answered.value = false
    correct.value = false
  }

  return {
    currentQuestion,
    currentIndex,
    answered,
    correct,
    totalScore,
    showScoreAnim,
    progress,
    answer,
    nextQuestion,
    reset,
  }
}
