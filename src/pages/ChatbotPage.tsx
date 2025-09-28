import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  MessageCircle, Send, Bot, User, Sparkles, Brain,
  Heart, Target, Zap, Shield, Award, Clock, Star,
  ChevronRight, X, ArrowLeft, ArrowRight
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import toast from 'react-hot-toast';

interface Message {
  id: string;
  text: string;
  sender: 'user' | 'bot';
  timestamp: Date;
  type?: 'text' | 'options' | 'assessment';
}

interface AssessmentQuestion {
  id: number;
  question: string;
  type: 'text' | 'scale' | 'multiple';
  options?: string[];
  required: boolean;
}

interface TherapyPlan {
  issue: string;
  severity: string;
  planDuration: string;
  recommendations: Array<{
    moduleId: string;
    title: string;
    description: string;
    priority: 'high' | 'medium' | 'low';
    color: string;
  }>;
  dailyGoals: string[];
  weeklyGoals: string[];
  expectedOutcomes: string[];
}

function ChatbotPage() {
  const { user } = useAuth();
  const { theme } = useTheme();
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [showAssessment, setShowAssessment] = useState(false);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [assessmentAnswers, setAssessmentAnswers] = useState<Record<number, any>>({});
  const [selectedIssue, setSelectedIssue] = useState<string>('');
  const [generatedPlan, setGeneratedPlan] = useState<TherapyPlan | null>(null);
  const [showPlan, setShowPlan] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const mentalHealthIssues = [
    { id: 'anxiety', name: 'Anxiety Disorders', icon: Zap, color: 'from-yellow-500 to-orange-500' },
    { id: 'depression', name: 'Depression', icon: Heart, color: 'from-blue-500 to-purple-500' },
    { id: 'stress', name: 'Stress Management', icon: Target, color: 'from-red-500 to-pink-500' },
    { id: 'trauma', name: 'Trauma & PTSD', icon: Shield, color: 'from-purple-500 to-indigo-500' },
    { id: 'relationships', name: 'Relationship Issues', icon: Heart, color: 'from-pink-500 to-rose-500' },
    { id: 'sleep', name: 'Sleep Disorders', icon: Clock, color: 'from-indigo-500 to-blue-500' },
    { id: 'addiction', name: 'Addiction Recovery', icon: Award, color: 'from-green-500 to-teal-500' },
    { id: 'eating', name: 'Eating Disorders', icon: Star, color: 'from-orange-500 to-red-500' }
  ];

  const assessmentQuestions: Record<string, AssessmentQuestion[]> = {
    anxiety: [
      {
        id: 1,
        question: "Can you describe a recent situation where you felt anxious? What was happening around you and what thoughts went through your mind?",
        type: 'text',
        required: true
      },
      {
        id: 2,
        question: "On a scale of 1-10, how would you rate your current anxiety level?",
        type: 'scale',
        required: true
      },
      {
        id: 3,
        question: "How often do you experience anxiety symptoms?",
        type: 'multiple',
        options: ['Daily', 'Several times a week', 'Weekly', 'Monthly', 'Rarely'],
        required: true
      },
      {
        id: 4,
        question: "What physical symptoms do you notice when you're anxious?",
        type: 'multiple',
        options: ['Racing heart', 'Sweating', 'Trembling', 'Shortness of breath', 'Nausea', 'Dizziness', 'Muscle tension'],
        required: true
      },
      {
        id: 5,
        question: "What situations or triggers tend to make your anxiety worse?",
        type: 'text',
        required: true
      },
      {
        id: 6,
        question: "How does anxiety impact your daily life and relationships?",
        type: 'text',
        required: true
      },
      {
        id: 7,
        question: "Have you tried any coping strategies before? If so, what worked or didn't work?",
        type: 'text',
        required: true
      },
      {
        id: 8,
        question: "How motivated are you to work on managing your anxiety?",
        type: 'scale',
        required: true
      },
      {
        id: 9,
        question: "Do you have support from family or friends regarding your mental health?",
        type: 'multiple',
        options: ['Very supportive', 'Somewhat supportive', 'Not very supportive', 'No support', 'Prefer not to say'],
        required: true
      },
      {
        id: 10,
        question: "What would you most like to achieve through therapy?",
        type: 'text',
        required: true
      }
    ],
    depression: [
      {
        id: 1,
        question: "How long have you been experiencing feelings of sadness or depression?",
        type: 'multiple',
        options: ['Less than 2 weeks', '2-4 weeks', '1-3 months', '3-6 months', 'More than 6 months'],
        required: true
      },
      {
        id: 2,
        question: "On a scale of 1-10, how would you rate your current mood?",
        type: 'scale',
        required: true
      },
      {
        id: 3,
        question: "How has your energy level been lately?",
        type: 'multiple',
        options: ['Very low', 'Low', 'Moderate', 'Good', 'High'],
        required: true
      },
      {
        id: 4,
        question: "Have you noticed changes in your sleep patterns?",
        type: 'multiple',
        options: ['Sleeping too much', 'Trouble falling asleep', 'Waking up early', 'Restless sleep', 'No changes'],
        required: true
      },
      {
        id: 5,
        question: "How has your appetite or eating habits changed?",
        type: 'multiple',
        options: ['Eating much less', 'Eating much more', 'No appetite', 'Comfort eating', 'No changes'],
        required: true
      },
      {
        id: 6,
        question: "Do you still find enjoyment in activities you used to love?",
        type: 'multiple',
        options: ['Not at all', 'Very little', 'Sometimes', 'Most of the time', 'Yes, as much as before'],
        required: true
      },
      {
        id: 7,
        question: "How often do you have negative thoughts about yourself?",
        type: 'multiple',
        options: ['Almost constantly', 'Very often', 'Sometimes', 'Rarely', 'Never'],
        required: true
      },
      {
        id: 8,
        question: "Have you had thoughts of self-harm or suicide?",
        type: 'multiple',
        options: ['Yes, frequently', 'Yes, sometimes', 'Yes, but rarely', 'No, never'],
        required: true
      },
      {
        id: 9,
        question: "How is depression affecting your work, school, or daily responsibilities?",
        type: 'text',
        required: true
      },
      {
        id: 10,
        question: "What support system do you currently have in place?",
        type: 'text',
        required: true
      }
    ],
    stress: [
      {
        id: 1,
        question: "What are the main sources of stress in your life right now?",
        type: 'text',
        required: true
      },
      {
        id: 2,
        question: "On a scale of 1-10, how stressed do you feel on an average day?",
        type: 'scale',
        required: true
      },
      {
        id: 3,
        question: "How long have you been experiencing this level of stress?",
        type: 'multiple',
        options: ['Less than a month', '1-3 months', '3-6 months', '6-12 months', 'More than a year'],
        required: true
      },
      {
        id: 4,
        question: "What physical symptoms of stress do you experience?",
        type: 'multiple',
        options: ['Headaches', 'Muscle tension', 'Fatigue', 'Sleep problems', 'Digestive issues', 'High blood pressure'],
        required: true
      },
      {
        id: 5,
        question: "How does stress affect your mood and emotions?",
        type: 'text',
        required: true
      },
      {
        id: 6,
        question: "What coping strategies do you currently use to manage stress?",
        type: 'text',
        required: true
      },
      {
        id: 7,
        question: "How is stress impacting your relationships with others?",
        type: 'multiple',
        options: ['Significantly', 'Moderately', 'Slightly', 'Not at all'],
        required: true
      },
      {
        id: 8,
        question: "Do you feel you have control over the stressful situations in your life?",
        type: 'scale',
        required: true
      },
      {
        id: 9,
        question: "How motivated are you to learn new stress management techniques?",
        type: 'scale',
        required: true
      },
      {
        id: 10,
        question: "What would your ideal stress-free day look like?",
        type: 'text',
        required: true
      }
    ]
  };

  useEffect(() => {
    // Initialize with welcome message
    const welcomeMessage: Message = {
      id: '1',
      text: `Hello ${user?.name}! I'm your AI mental health assistant. I'm here to provide support, guidance, and help you on your wellness journey. How are you feeling today?`,
      sender: 'bot',
      timestamp: new Date()
    };
    setMessages([welcomeMessage]);
  }, [user]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const addMessage = (text: string, sender: 'user' | 'bot', type: 'text' | 'options' | 'assessment' = 'text') => {
    const newMessage: Message = {
      id: Date.now().toString(),
      text,
      sender,
      timestamp: new Date(),
      type
    };
    setMessages(prev => [...prev, newMessage]);
  };

  const handleSendMessage = () => {
    if (!inputText.trim()) return;

    addMessage(inputText, 'user');
    setInputText('');
    setIsTyping(true);

    // Simulate bot response
    setTimeout(() => {
      setIsTyping(false);
      
      if (inputText.toLowerCase().includes('help') || inputText.toLowerCase().includes('support')) {
        addMessage("I'm here to help! I can assist you with various mental health concerns. Would you like to start with a personalized assessment to create a therapy plan tailored to your needs?", 'bot');
        setTimeout(() => {
          addMessage("Please select the area you'd like to focus on:", 'bot', 'options');
        }, 1000);
      } else if (inputText.toLowerCase().includes('anxiety') || inputText.toLowerCase().includes('worried') || inputText.toLowerCase().includes('nervous')) {
        addMessage("I understand you're dealing with anxiety. This is very common and treatable. Would you like me to create a personalized therapy plan for anxiety management?", 'bot');
        setTimeout(() => {
          addMessage("Please select the area you'd like to focus on:", 'bot', 'options');
        }, 1000);
      } else if (inputText.toLowerCase().includes('sad') || inputText.toLowerCase().includes('depressed') || inputText.toLowerCase().includes('down')) {
        addMessage("I hear that you're going through a difficult time. Depression is a serious condition, but with the right support and tools, you can feel better. Let me help you create a personalized plan.", 'bot');
        setTimeout(() => {
          addMessage("Please select the area you'd like to focus on:", 'bot', 'options');
        }, 1000);
      } else {
        const responses = [
          "Thank you for sharing that with me. It takes courage to reach out for support.",
          "I appreciate you opening up. Mental health is just as important as physical health.",
          "That sounds challenging. Remember, you're not alone in this journey.",
          "I'm here to listen and support you. Would you like to explore some coping strategies?",
          "Your feelings are valid. Let's work together to find ways to help you feel better."
        ];
        const randomResponse = responses[Math.floor(Math.random() * responses.length)];
        addMessage(randomResponse, 'bot');
        
        setTimeout(() => {
          addMessage("Would you like me to create a personalized therapy plan for you? I can assess your specific needs and recommend the most effective therapeutic approaches.", 'bot');
          setTimeout(() => {
            addMessage("Please select the area you'd like to focus on:", 'bot', 'options');
          }, 1500);
        }, 2000);
      }
    }, 1500);
  };

  const handleIssueSelect = (issue: string) => {
    setSelectedIssue(issue);
    const selectedIssueData = mentalHealthIssues.find(i => i.id === issue);
    addMessage(`I'd like to focus on ${selectedIssueData?.name}`, 'user');
    
    setTimeout(() => {
      setIsTyping(true);
      setTimeout(() => {
        setIsTyping(false);
        addMessage(`Great! I'll ask you some questions about ${selectedIssueData?.name.toLowerCase()} to create the best therapy plan for you. Let's begin:`, 'bot');
        setShowAssessment(true);
      }, 1500);
    }, 500);
  };

  const handleAssessmentAnswer = (answer: any) => {
    setAssessmentAnswers(prev => ({ ...prev, [currentQuestion]: answer }));
  };

  const nextQuestion = () => {
    const questions = assessmentQuestions[selectedIssue] || [];
    if (currentQuestion < questions.length - 1) {
      setCurrentQuestion(prev => prev + 1);
    } else {
      completeAssessment();
    }
  };

  const previousQuestion = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion(prev => prev - 1);
    }
  };

  const completeAssessment = () => {
    setShowAssessment(false);
    setIsTyping(true);
    
    setTimeout(() => {
      setIsTyping(false);
      const plan = generateTherapyPlan();
      setGeneratedPlan(plan);
      addMessage("Based on your responses, I've created a personalized therapy plan for you. This plan is designed specifically for your needs and goals.", 'bot');
      
      setTimeout(() => {
        setShowPlan(true);
      }, 1000);
    }, 2000);
  };

  const generateTherapyPlan = (): TherapyPlan => {
    const selectedIssueData = mentalHealthIssues.find(i => i.id === selectedIssue);
    const answers = assessmentAnswers;
    
    // Determine severity based on scale answers
    const scaleAnswers = Object.values(answers).filter(a => typeof a === 'number');
    const averageScale = scaleAnswers.length > 0 ? scaleAnswers.reduce((sum, val) => sum + val, 0) / scaleAnswers.length : 5;
    
    let severity = 'Moderate';
    if (averageScale <= 3) severity = 'Mild';
    else if (averageScale >= 7) severity = 'Severe';

    const planTemplates: Record<string, any> = {
      anxiety: {
        planDuration: severity === 'Mild' ? '4-6 weeks' : severity === 'Moderate' ? '6-8 weeks' : '8-12 weeks',
        recommendations: [
          { moduleId: 'mindfulness', title: 'Mindfulness & Breathing', description: 'Learn breathing techniques to manage anxiety', priority: 'high', color: 'from-blue-500 to-cyan-500' },
          { moduleId: 'cbt', title: 'CBT Thought Records', description: 'Challenge anxious thoughts with evidence', priority: 'high', color: 'from-purple-500 to-pink-500' },
          { moduleId: 'stress', title: 'Stress Management', description: 'Develop healthy coping strategies', priority: 'medium', color: 'from-teal-500 to-green-500' },
          { moduleId: 'exposure', title: 'Exposure Therapy', description: 'Gradually face feared situations safely', priority: 'medium', color: 'from-orange-500 to-red-500' }
        ],
        dailyGoals: [
          'Practice 10 minutes of deep breathing',
          'Complete one thought record',
          'Use grounding techniques when anxious',
          'Maintain regular sleep schedule'
        ],
        weeklyGoals: [
          'Complete 3 mindfulness sessions',
          'Identify and challenge 5 anxious thoughts',
          'Practice one exposure exercise',
          'Track anxiety levels daily'
        ],
        expectedOutcomes: [
          'Reduced frequency and intensity of anxiety symptoms',
          'Improved ability to manage anxious thoughts',
          'Better coping strategies for stressful situations',
          'Increased confidence in daily activities'
        ]
      },
      depression: {
        planDuration: severity === 'Mild' ? '6-8 weeks' : severity === 'Moderate' ? '8-12 weeks' : '12-16 weeks',
        recommendations: [
          { moduleId: 'cbt', title: 'CBT Thought Records', description: 'Address negative thought patterns', priority: 'high', color: 'from-purple-500 to-pink-500' },
          { moduleId: 'gratitude', title: 'Gratitude Journal', description: 'Cultivate positive thinking habits', priority: 'high', color: 'from-green-500 to-teal-500' },
          { moduleId: 'mindfulness', title: 'Mindfulness Practice', description: 'Develop present-moment awareness', priority: 'medium', color: 'from-blue-500 to-cyan-500' },
          { moduleId: 'music', title: 'Music Therapy', description: 'Use music for mood regulation', priority: 'medium', color: 'from-purple-500 to-blue-500' }
        ],
        dailyGoals: [
          'Write 3 things you\'re grateful for',
          'Complete one thought record',
          'Engage in one pleasant activity',
          'Practice self-compassion'
        ],
        weeklyGoals: [
          'Complete 4 CBT exercises',
          'Maintain gratitude journal daily',
          'Engage in social activities',
          'Monitor mood patterns'
        ],
        expectedOutcomes: [
          'Improved mood and emotional regulation',
          'Increased motivation and energy',
          'Better sleep and appetite',
          'Enhanced sense of self-worth'
        ]
      },
      stress: {
        planDuration: '4-6 weeks',
        recommendations: [
          { moduleId: 'stress', title: 'Stress Management', description: 'Learn effective stress reduction techniques', priority: 'high', color: 'from-teal-500 to-green-500' },
          { moduleId: 'mindfulness', title: 'Mindfulness & Breathing', description: 'Use mindfulness for stress relief', priority: 'high', color: 'from-blue-500 to-cyan-500' },
          { moduleId: 'music', title: 'Relaxation Music', description: 'Use music for relaxation', priority: 'medium', color: 'from-purple-500 to-blue-500' },
          { moduleId: 'tetris', title: 'Tetris Therapy', description: 'Gamified stress relief', priority: 'low', color: 'from-cyan-500 to-blue-500' }
        ],
        dailyGoals: [
          'Practice stress reduction techniques',
          'Take regular breaks throughout the day',
          'Use breathing exercises during stressful moments',
          'Maintain work-life balance'
        ],
        weeklyGoals: [
          'Complete stress management modules',
          'Identify and address stress triggers',
          'Develop healthy coping mechanisms',
          'Track stress levels daily'
        ],
        expectedOutcomes: [
          'Reduced overall stress levels',
          'Better stress management skills',
          'Improved work-life balance',
          'Enhanced resilience to stressors'
        ]
      }
    };

    const template = planTemplates[selectedIssue] || planTemplates.anxiety;
    
    return {
      issue: selectedIssueData?.name || 'General Wellness',
      severity,
      ...template
    };
  };

  const acceptPlan = () => {
    if (generatedPlan) {
      // Save the therapy plan to user progress
      const userProgress = {
        userId: user?.id,
        currentPlan: generatedPlan,
        startDate: new Date().toISOString(),
        completedTherapies: [],
        assessmentAnswers
      };
      
      localStorage.setItem('mindcare_user_progress', JSON.stringify(userProgress));
      
      setShowPlan(false);
      addMessage("Perfect! I've saved your personalized therapy plan. You can start with any of the recommended modules. Remember, I'm here whenever you need support or have questions about your journey.", 'bot');
      
      toast.success('Your personalized therapy plan has been created!');
    }
  };

  const getCurrentQuestion = () => {
    const questions = assessmentQuestions[selectedIssue] || [];
    return questions[currentQuestion];
  };

  const renderAssessmentInput = (question: AssessmentQuestion) => {
    switch (question.type) {
      case 'text':
        return (
          <textarea
            value={assessmentAnswers[currentQuestion] || ''}
            onChange={(e) => handleAssessmentAnswer(e.target.value)}
            placeholder="Please share your thoughts and feelings in detail..."
            rows={4}
            className={`w-full px-4 py-3 rounded-xl border focus:outline-none focus:ring-2 focus:ring-purple-500 resize-none ${
              theme === 'dark'
                ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-400'
                : 'bg-white border-gray-300 text-gray-900 placeholder-gray-500'
            }`}
          />
        );
      case 'scale':
        return (
          <div className="space-y-4">
            <div className="text-center">
              <span className={`text-3xl font-bold text-purple-500`}>
                {assessmentAnswers[currentQuestion] || 5}
              </span>
              <span className={`text-lg ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                /10
              </span>
            </div>
            <input
              type="range"
              min="1"
              max="10"
              value={assessmentAnswers[currentQuestion] || 5}
              onChange={(e) => handleAssessmentAnswer(parseInt(e.target.value))}
              className="w-full h-3 rounded-lg appearance-none cursor-pointer bg-gradient-to-r from-green-400 to-red-500"
            />
            <div className="flex justify-between text-sm">
              <span className={theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}>Low</span>
              <span className={theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}>High</span>
            </div>
          </div>
        );
      case 'multiple':
        return (
          <div className="space-y-2">
            {question.options?.map((option, index) => (
              <motion.button
                key={index}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => handleAssessmentAnswer(option)}
                className={`w-full p-3 text-left rounded-lg border transition-all duration-200 ${
                  assessmentAnswers[currentQuestion] === option
                    ? 'bg-purple-100 dark:bg-purple-900/50 border-purple-300 dark:border-purple-700'
                    : theme === 'dark'
                    ? 'border-gray-600 bg-gray-700/50 hover:bg-gray-700'
                    : 'border-gray-200 bg-gray-50 hover:border-purple-300'
                }`}
              >
                <span className={theme === 'dark' ? 'text-white' : 'text-gray-800'}>
                  {option}
                </span>
              </motion.button>
            ))}
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className={`h-screen flex flex-col ${
      theme === 'dark' ? 'bg-gray-900' : 'bg-gradient-to-br from-purple-50 via-blue-50 to-teal-50'
    }`}>
      <div className="flex-1 overflow-y-auto p-4">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-4"
        >
          <h1 className={`text-2xl font-bold mb-2 ${
            theme === 'dark' ? 'text-white' : 'text-gray-800'
          }`}>
            AI Mental Health Assistant
          </h1>
          <p className={`text-sm ${
            theme === 'dark' ? 'text-gray-300' : 'text-gray-600'
          }`}>
            Your personal AI companion for mental wellness support and guidance
          </p>
        </motion.div>

        {/* Chat Messages */}
        <div className={`flex-1 p-4 rounded-xl shadow-lg mb-4 ${
          theme === 'dark' ? 'bg-gray-800' : 'bg-white'
        }`}>
          <div className="space-y-4 max-h-96 overflow-y-auto">
            {messages.map((message) => (
              <motion.div
                key={message.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className={`flex ${message.sender === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div className={`max-w-xs lg:max-w-md px-4 py-3 rounded-2xl ${
                  message.sender === 'user'
                    ? 'bg-gradient-to-r from-purple-500 to-blue-500 text-white'
                    : theme === 'dark'
                    ? 'bg-gray-700 text-gray-200'
                    : 'bg-gray-100 text-gray-800'
                }`}>
                  {message.sender === 'bot' && (
                    <div className="flex items-center space-x-2 mb-2">
                      <Bot className="w-4 h-4" />
                      <span className="text-xs font-medium">AI Assistant</span>
                    </div>
                  )}
                  <p className="text-sm">{message.text}</p>
                  <p className={`text-xs mt-2 opacity-70`}>
                    {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </p>
                </div>
              </motion.div>
            ))}

            {/* Issue Selection Options */}
            {messages.length > 0 && messages[messages.length - 1].type === 'options' && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="grid grid-cols-2 md:grid-cols-4 gap-3"
              >
                {mentalHealthIssues.map((issue) => (
                  <motion.button
                    key={issue.id}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => handleIssueSelect(issue.id)}
                    className={`p-3 rounded-xl transition-all duration-200 ${
                      theme === 'dark' ? 'bg-gray-700 hover:bg-gray-600' : 'bg-white hover:shadow-lg'
                    } shadow-lg`}
                  >
                    <div className={`w-8 h-8 rounded-lg bg-gradient-to-r ${issue.color} flex items-center justify-center mx-auto mb-2`}>
                      <issue.icon className="w-4 h-4 text-white" />
                    </div>
                    <h3 className={`text-xs font-semibold ${
                      theme === 'dark' ? 'text-white' : 'text-gray-800'
                    }`}>
                      {issue.name}
                    </h3>
                  </motion.button>
                ))}
              </motion.div>
            )}

            {isTyping && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex justify-start"
              >
                <div className={`px-4 py-3 rounded-2xl ${
                  theme === 'dark' ? 'bg-gray-700' : 'bg-gray-100'
                }`}>
                  <div className="flex items-center space-x-2">
                    <Bot className="w-4 h-4" />
                    <div className="flex space-x-1">
                      <motion.div
                        animate={{ scale: [1, 1.2, 1] }}
                        transition={{ duration: 0.6, repeat: Infinity, delay: 0 }}
                        className="w-2 h-2 bg-purple-500 rounded-full"
                      />
                      <motion.div
                        animate={{ scale: [1, 1.2, 1] }}
                        transition={{ duration: 0.6, repeat: Infinity, delay: 0.2 }}
                        className="w-2 h-2 bg-purple-500 rounded-full"
                      />
                      <motion.div
                        animate={{ scale: [1, 1.2, 1] }}
                        transition={{ duration: 0.6, repeat: Infinity, delay: 0.4 }}
                        className="w-2 h-2 bg-purple-500 rounded-full"
                      />
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
            <div ref={messagesEndRef} />
          </div>
        </div>

        {/* Message Input */}
        <div className="flex items-center space-x-3">
          <div className="flex-1 relative">
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
              placeholder="Type your message here..."
              className={`w-full px-4 py-3 rounded-xl border ${
                theme === 'dark'
                  ? 'bg-gray-800 border-gray-600 text-white'
                  : 'bg-white border-gray-300 text-gray-900'
              } focus:outline-none focus:ring-2 focus:ring-purple-500`}
            />
          </div>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={handleSendMessage}
            disabled={!inputText.trim()}
            className="p-3 bg-gradient-to-r from-purple-500 to-blue-500 text-white rounded-xl hover:from-purple-600 hover:to-blue-600 focus:outline-none focus:ring-2 focus:ring-purple-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
          >
            <Send className="w-5 h-5" />
          </motion.button>
        </div>
      </div>

      {/* Assessment Modal - Made wider and more rectangular */}
      <AnimatePresence>
        {showAssessment && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className={`w-full max-w-4xl h-auto max-h-[80vh] rounded-2xl shadow-2xl overflow-hidden ${
                theme === 'dark' ? 'bg-gray-800' : 'bg-white'
              }`}
            >
              <div className="flex flex-col h-full">
                {/* Header */}
                <div className={`p-6 border-b ${
                  theme === 'dark' ? 'border-gray-700' : 'border-gray-200'
                }`}>
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className={`text-xl font-bold ${
                        theme === 'dark' ? 'text-white' : 'text-gray-800'
                      }`}>
                        Question {currentQuestion + 1} of {assessmentQuestions[selectedIssue]?.length || 10}
                      </h3>
                      <p className={`text-sm mt-1 ${
                        theme === 'dark' ? 'text-gray-400' : 'text-gray-600'
                      }`}>
                        {mentalHealthIssues.find(i => i.id === selectedIssue)?.name} Assessment
                      </p>
                    </div>
                    <button
                      onClick={() => setShowAssessment(false)}
                      className={`p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors ${
                        theme === 'dark' ? 'text-gray-400' : 'text-gray-600'
                      }`}
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>
                  
                  {/* Progress Bar */}
                  <div className={`w-full h-2 rounded-full mt-4 ${
                    theme === 'dark' ? 'bg-gray-700' : 'bg-gray-200'
                  }`}>
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-purple-500 to-blue-500 transition-all duration-300"
                      style={{ 
                        width: `${((currentQuestion + 1) / (assessmentQuestions[selectedIssue]?.length || 10)) * 100}%` 
                      }}
                    />
                  </div>
                </div>

                {/* Content */}
                <div className="flex-1 p-6 overflow-y-auto">
                  <div className="grid lg:grid-cols-2 gap-8 h-full">
                    {/* Question Section */}
                    <div className="flex flex-col justify-center">
                      <h4 className={`text-lg font-semibold mb-6 leading-relaxed ${
                        theme === 'dark' ? 'text-white' : 'text-gray-800'
                      }`}>
                        {getCurrentQuestion()?.question}
                      </h4>
                      
                      {getCurrentQuestion()?.required && (
                        <p className={`text-sm mb-4 ${
                          theme === 'dark' ? 'text-gray-400' : 'text-gray-600'
                        }`}>
                          * This question is required
                        </p>
                      )}
                    </div>

                    {/* Answer Section */}
                    <div className="flex flex-col justify-center">
                      {getCurrentQuestion() && renderAssessmentInput(getCurrentQuestion())}
                    </div>
                  </div>
                </div>

                {/* Footer */}
                <div className={`p-6 border-t ${
                  theme === 'dark' ? 'border-gray-700' : 'border-gray-200'
                }`}>
                  <div className="flex items-center justify-between">
                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={previousQuestion}
                      disabled={currentQuestion === 0}
                      className={`flex items-center space-x-2 px-4 py-2 rounded-lg font-medium transition-all duration-200 ${
                        currentQuestion === 0
                          ? 'opacity-50 cursor-not-allowed'
                          : theme === 'dark'
                          ? 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                          : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                      }`}
                    >
                      <ArrowLeft className="w-4 h-4" />
                      <span>Previous</span>
                    </motion.button>

                    <div className="flex items-center space-x-2">
                      {Array.from({ length: assessmentQuestions[selectedIssue]?.length || 10 }).map((_, index) => (
                        <div
                          key={index}
                          className={`w-2 h-2 rounded-full transition-all duration-200 ${
                            index <= currentQuestion
                              ? 'bg-purple-500'
                              : theme === 'dark'
                              ? 'bg-gray-600'
                              : 'bg-gray-300'
                          }`}
                        />
                      ))}
                    </div>

                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={nextQuestion}
                      disabled={!assessmentAnswers[currentQuestion]}
                      className={`flex items-center space-x-2 px-6 py-2 rounded-lg font-medium transition-all duration-200 ${
                        !assessmentAnswers[currentQuestion]
                          ? 'opacity-50 cursor-not-allowed bg-gray-400'
                          : 'bg-gradient-to-r from-purple-500 to-blue-500 text-white hover:from-purple-600 hover:to-blue-600'
                      }`}
                    >
                      <span>
                        {currentQuestion === (assessmentQuestions[selectedIssue]?.length || 10) - 1 ? 'Complete' : 'Next Question'}
                      </span>
                      <ArrowRight className="w-4 h-4" />
                    </motion.button>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Therapy Plan Modal */}
      <AnimatePresence>
        {showPlan && generatedPlan && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className={`max-w-4xl w-full max-h-[90vh] rounded-2xl shadow-2xl overflow-hidden ${
                theme === 'dark' ? 'bg-gray-800' : 'bg-white'
              }`}
            >
              <div className="flex flex-col h-full">
                {/* Header */}
                <div className={`p-6 border-b ${
                  theme === 'dark' ? 'border-gray-700' : 'border-gray-200'
                }`}>
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className={`text-2xl font-bold ${
                        theme === 'dark' ? 'text-white' : 'text-gray-800'
                      }`}>
                        Your Personalized Therapy Plan
                      </h3>
                      <p className={`text-sm mt-1 ${
                        theme === 'dark' ? 'text-gray-400' : 'text-gray-600'
                      }`}>
                        {generatedPlan.issue} • {generatedPlan.severity} Severity • {generatedPlan.planDuration}
                      </p>
                    </div>
                    <button
                      onClick={() => setShowPlan(false)}
                      className={`p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors ${
                        theme === 'dark' ? 'text-gray-400' : 'text-gray-600'
                      }`}
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>
                </div>

                {/* Content */}
                <div className="flex-1 overflow-y-auto p-6">
                  <div className="grid lg:grid-cols-2 gap-8">
                    {/* Recommended Therapies */}
                    <div>
                      <h4 className={`text-lg font-semibold mb-4 ${
                        theme === 'dark' ? 'text-white' : 'text-gray-800'
                      }`}>
                        Recommended Therapies
                      </h4>
                      <div className="space-y-3">
                        {generatedPlan.recommendations.map((rec, index) => (
                          <motion.div
                            key={index}
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: index * 0.1 }}
                            className={`p-4 rounded-lg border ${
                              rec.priority === 'high' 
                                ? 'border-purple-300 dark:border-purple-700 bg-purple-50 dark:bg-purple-900/20'
                                : theme === 'dark'
                                ? 'border-gray-600 bg-gray-700/50'
                                : 'border-gray-200 bg-gray-50'
                            }`}
                          >
                            <div className="flex items-center space-x-3">
                              <div className={`w-10 h-10 rounded-lg bg-gradient-to-r ${rec.color} flex items-center justify-center`}>
                                <Target className="w-5 h-5 text-white" />
                              </div>
                              <div className="flex-1">
                                <h5 className={`font-semibold ${
                                  theme === 'dark' ? 'text-white' : 'text-gray-800'
                                }`}>
                                  {rec.title}
                                </h5>
                                <p className={`text-sm ${
                                  theme === 'dark' ? 'text-gray-400' : 'text-gray-600'
                                }`}>
                                  {rec.description}
                                </p>
                              </div>
                              <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                                rec.priority === 'high' ? 'bg-red-100 text-red-800' :
                                rec.priority === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                                'bg-green-100 text-green-800'
                              }`}>
                                {rec.priority}
                              </span>
                            </div>
                          </motion.div>
                        ))}
                      </div>
                    </div>

                    {/* Goals & Outcomes */}
                    <div className="space-y-6">
                      <div>
                        <h4 className={`text-lg font-semibold mb-3 ${
                          theme === 'dark' ? 'text-white' : 'text-gray-800'
                        }`}>
                          Daily Goals
                        </h4>
                        <div className="space-y-2">
                          {generatedPlan.dailyGoals.map((goal, index) => (
                            <div key={index} className="flex items-center space-x-2">
                              <CheckCircle className="w-4 h-4 text-green-500" />
                              <span className={`text-sm ${
                                theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                              }`}>
                                {goal}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div>
                        <h4 className={`text-lg font-semibold mb-3 ${
                          theme === 'dark' ? 'text-white' : 'text-gray-800'
                        }`}>
                          Weekly Goals
                        </h4>
                        <div className="space-y-2">
                          {generatedPlan.weeklyGoals.map((goal, index) => (
                            <div key={index} className="flex items-center space-x-2">
                              <Star className="w-4 h-4 text-purple-500" />
                              <span className={`text-sm ${
                                theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                              }`}>
                                {goal}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div>
                        <h4 className={`text-lg font-semibold mb-3 ${
                          theme === 'dark' ? 'text-white' : 'text-gray-800'
                        }`}>
                          Expected Outcomes
                        </h4>
                        <div className="space-y-2">
                          {generatedPlan.expectedOutcomes.map((outcome, index) => (
                            <div key={index} className="flex items-center space-x-2">
                              <Award className="w-4 h-4 text-yellow-500" />
                              <span className={`text-sm ${
                                theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                              }`}>
                                {outcome}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Footer */}
                <div className={`p-6 border-t ${
                  theme === 'dark' ? 'border-gray-700' : 'border-gray-200'
                }`}>
                  <div className="flex space-x-4">
                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => setShowPlan(false)}
                      className={`flex-1 py-3 rounded-xl font-medium ${
                        theme === 'dark'
                          ? 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                          : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                      }`}
                    >
                      Review Later
                    </motion.button>
                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={acceptPlan}
                      className="flex-1 py-3 bg-gradient-to-r from-purple-500 to-blue-500 text-white rounded-xl font-medium hover:from-purple-600 hover:to-blue-600 transition-all duration-300"
                    >
                      Accept & Start Plan
                    </motion.button>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default ChatbotPage;