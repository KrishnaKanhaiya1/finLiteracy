import { Database } from '../backend/src/database/index.js';
import { initializeDatabase } from '../backend/src/database/connection.js';
import { hashPassword } from '../backend/src/utils/password.js';

interface LessonData {
  en: {
    title: string;
    description: string;
    content: string;
    category: string;
  };
  hi: {
    title: string;
    description: string;
    content: string;
  };
  quizQuestions: {
    question: string;
    options: string[];
    correct_answer: number;
    explanation: string;
  }[];
}

const LESSONS: LessonData[] = [
  {
    en: {
      title: 'What is Money?',
      description: 'Understanding the basics of money and its role in your life',
      content: 'Money is a medium of exchange that helps us buy things we need. In India, the Reserve Bank of India (RBI) manages our currency - the Indian Rupee (₹). Understanding money is the first step toward financial independence. Money serves three main purposes: a medium of exchange, a store of value, and a unit of account.',
      category: 'Basics',
    },
    hi: {
      title: 'पैसा क्या है?',
      description: 'पैसे की मूल बातों को समझना',
      content: 'पैसा एक माध्यम है जो हमें वस्तुओं को खरीदने में मदद करता है। भारत में, RBI हमारी मुद्रा - भारतीय रुपया (₹) का प्रबंधन करता है।',
    },
    quizQuestions: [
      {
        question: 'What is the primary purpose of money?',
        options: ['A medium of exchange', 'A decoration', 'A historical artifact', 'None of these'],
        correct_answer: 0,
        explanation: 'Money is primarily used as a medium of exchange to buy goods and services.',
      },
      {
        question: 'Who manages the Indian Rupee?',
        options: ['SEBI', 'Reserve Bank of India', 'Finance Ministry', 'State Bank of India'],
        correct_answer: 1,
        explanation: 'The Reserve Bank of India (RBI) is the central bank that manages the Indian Rupee.',
      },
      {
        question: 'Which of these is NOT a function of money?',
        options: ['Medium of exchange', 'Store of value', 'Unit of account', 'Source of happiness'],
        correct_answer: 3,
        explanation: 'Money serves as a medium of exchange, store of value, and unit of account - but not a guaranteed source of happiness!',
      },
    ],
  },
  {
    en: {
      title: 'Budgeting 101',
      description: 'Learn to create and stick to a budget using the 50-30-20 rule',
      content: 'A budget is a plan for your money. The popular 50-30-20 rule suggests: 50% for needs (rent, food, bills), 30% for wants (entertainment, shopping), and 20% for savings & investments. Track your income and expenses to stay in control. Apps like Walnut or Money Manager can help.',
      category: 'Budgeting',
    },
    hi: {
      title: 'बजट बनाना 101',
      description: 'बजट कैसे बनाएं और 50-30-20 नियम',
      content: 'बजट आपके पैसे की एक योजना है। 50-30-20 नियम: 50% जरूरतों के लिए, 30% इच्छाओं के लिए, 20% बचत और निवेश के लिए।',
    },
    quizQuestions: [
      {
        question: 'In the 50-30-20 rule, how much should go to savings?',
        options: ['50%', '30%', '20%', '10%'],
        correct_answer: 2,
        explanation: 'The 50-30-20 rule suggests putting 20% of your income toward savings and investments.',
      },
      {
        question: 'Which expense falls under "needs" in a budget?',
        options: ['Movie tickets', 'Rent', 'Shopping', 'Gaming'],
        correct_answer: 1,
        explanation: 'Rent is a need - you must pay it regardless. Movies and shopping are wants.',
      },
      {
        question: 'What is the first step in budgeting?',
        options: ['Buy what you want', 'Track your income and expenses', 'Take a loan', 'Ignore bills'],
        correct_answer: 1,
        explanation: 'Tracking income and expenses is the foundation of any good budget.',
      },
    ],
  },
  {
    en: {
      title: 'Emergency Fund',
      description: 'Why you need 3-6 months of savings as a safety net',
      content: 'An emergency fund protects you from unexpected expenses like medical bills, job loss, or urgent repairs. Aim for 3-6 months of living costs in a savings account or liquid fund. Start small - even ₹500/month adds up. Never invest your emergency fund in risky assets.',
      category: 'Savings',
    },
    hi: {
      title: 'आपातकालीन निधि',
      description: 'क्यों आपको 3-6 महीने की बचत की जरूरत है',
      content: 'एक आपातकालीन निधि आपको अप्रत्याशित खर्चों से बचाती है। 3-6 महीने के खर्चों के बराबर बचत का लक्ष्य रखें।',
    },
    quizQuestions: [
      {
        question: 'How many months of expenses should your emergency fund cover?',
        options: ['1 month', '3-6 months', '12 months', 'No need for emergency fund'],
        correct_answer: 1,
        explanation: 'Financial experts recommend 3-6 months of living expenses in your emergency fund.',
      },
      {
        question: 'Where should you keep your emergency fund?',
        options: ['In stocks', 'In a savings account or liquid fund', 'In gold jewelry', 'Under your mattress'],
        correct_answer: 1,
        explanation: 'A savings account or liquid fund provides easy access with minimal risk.',
      },
      {
        question: 'What counts as an emergency?',
        options: ['New phone launch', 'Medical bill', 'Sale at a store', 'Friend\'s birthday'],
        correct_answer: 1,
        explanation: 'Medical bills are genuine emergencies. Sales and new products are wants, not emergencies.',
      },
    ],
  },
  {
    en: {
      title: 'Power of Compounding',
      description: 'How your money grows exponentially over time',
      content: 'Compounding is earning returns on your returns. If you invest ₹10,000 at 12% annually: Year 1 = ₹11,200, Year 2 = ₹12,544, Year 10 = ₹31,058. The earlier you start, the more powerful compounding becomes. Einstein reportedly called it the 8th wonder of the world!',
      category: 'Investing',
    },
    hi: {
      title: 'चक्रवृद्धि की शक्ति',
      description: 'समय के साथ आपका पैसा कैसे बढ़ता है',
      content: 'चक्रवृद्धि है अपने रिटर्न पर रिटर्न प्राप्त करना। जितना जल्दी शुरू करें, उतना अच्छा।',
    },
    quizQuestions: [
      {
        question: 'What is compounding?',
        options: ['Earning interest only on principal', 'Earning returns on your returns', 'Losing money over time', 'A type of bank account'],
        correct_answer: 1,
        explanation: 'Compounding means earning returns not just on your original investment, but also on accumulated returns.',
      },
      {
        question: 'Who reportedly called compounding the "8th wonder of the world"?',
        options: ['Warren Buffett', 'Einstein', 'Elon Musk', 'RBI Governor'],
        correct_answer: 1,
        explanation: 'This famous quote about compound interest is often attributed to Albert Einstein.',
      },
    ],
  },
  {
    en: {
      title: 'Understanding Inflation',
      description: 'Why prices go up and how it erodes your savings',
      content: 'Inflation reduces the purchasing power of money. If inflation is 6%, something that costs ₹100 today will cost ₹106 next year. India\'s average inflation is around 5-7%. This means your savings in a bank account (earning 3-4%) are actually LOSING value. You need investments that beat inflation.',
      category: 'Economics',
    },
    hi: {
      title: 'मुद्रास्फीति को समझें',
      description: 'कीमतें क्यों बढ़ती हैं और बचत पर प्रभाव',
      content: 'मुद्रास्फीति पैसे की क्रय शक्ति को कम करती है। भारत में औसत मुद्रास्फीति 5-7% है।',
    },
    quizQuestions: [
      {
        question: 'If inflation is 6%, what happens to ₹100 in one year?',
        options: ['It becomes ₹106', 'It can only buy what ₹94 buys today', 'Nothing changes', 'You earn ₹6'],
        correct_answer: 1,
        explanation: 'With 6% inflation, ₹100 loses purchasing power and can only buy what ₹94 could buy before.',
      },
      {
        question: 'What is India\'s approximate average inflation rate?',
        options: ['1-2%', '5-7%', '15-20%', '0%'],
        correct_answer: 1,
        explanation: 'India\'s average inflation typically ranges from 5-7% per year.',
      },
    ],
  },
  {
    en: {
      title: 'Introduction to Mutual Funds',
      description: 'Pool your money with others for professional management',
      content: 'Mutual funds pool money from many investors and invest in stocks, bonds, or other assets. A professional fund manager makes investment decisions. Benefits: diversification, professional management, and you can start with as little as ₹500/month via SIP. SEBI regulates all mutual funds in India.',
      category: 'Investing',
    },
    hi: {
      title: 'म्यूचुअल फंड की शुरुआत',
      description: 'बेहतर रिटर्न के लिए दूसरों के साथ पैसा जोड़ें',
      content: 'म्यूचुअल फंड कई निवेशकों के पैसे को पूल करते हैं और शेयर, बॉन्ड में निवेश करते हैं।',
    },
    quizQuestions: [
      {
        question: 'Who regulates mutual funds in India?',
        options: ['RBI', 'SEBI', 'IRDA', 'NABARD'],
        correct_answer: 1,
        explanation: 'Securities and Exchange Board of India (SEBI) regulates all mutual funds in India.',
      },
      {
        question: 'What is the minimum amount to start a SIP in most mutual funds?',
        options: ['₹10,000', '₹5,000', '₹500', '₹1,00,000'],
        correct_answer: 2,
        explanation: 'Many mutual funds allow starting a SIP with as little as ₹500 per month.',
      },
    ],
  },
  {
    en: {
      title: 'Index Funds Explained',
      description: 'Investing in the broad market made simple and cheap',
      content: 'Index funds track market indices like Nifty 50 or Sensex. They offer: broad diversification (you own a piece of top 50 companies), low expense ratios (0.1-0.5%), and historically strong long-term returns (~12% annual average). Warren Buffett recommends index funds for most investors.',
      category: 'Investing',
    },
    hi: {
      title: 'इंडेक्स फंड समझाया गया',
      description: 'बाजार निवेश को सरल बनाया गया',
      content: 'इंडेक्स फंड Nifty 50 जैसे बाजार सूचकांक को ट्रैक करते हैं। कम खर्च और विविधता मिलती है।',
    },
    quizQuestions: [
      {
        question: 'What does a Nifty 50 index fund track?',
        options: ['Top 50 companies on NSE', 'Only IT companies', 'Government bonds', 'Real estate'],
        correct_answer: 0,
        explanation: 'Nifty 50 tracks the top 50 companies listed on the National Stock Exchange (NSE).',
      },
      {
        question: 'Why do experts recommend index funds?',
        options: ['Guaranteed 100% returns', 'Low cost and broad diversification', 'No risk at all', 'They are secret investments'],
        correct_answer: 1,
        explanation: 'Index funds offer low expense ratios and diversification across many companies.',
      },
    ],
  },
  {
    en: {
      title: 'Diversification - Don\'t Put All Eggs in One Basket',
      description: 'Why spreading investments across assets reduces risk',
      content: 'Diversification means spreading your investments across different asset types: equity (stocks), debt (bonds, FDs), gold, and real estate. If one asset class falls, others may hold steady or rise. A simple portfolio: 60% equity index funds, 20% debt funds, 10% gold, 10% emergency cash.',
      category: 'Risk',
    },
    hi: {
      title: 'विविधता - सभी अंडे एक टोकरी में न रखें',
      description: 'निवेश को फैलाना क्यों महत्वपूर्ण है',
      content: 'विविधता विभिन्न संपत्तियों में निवेश फैलाकर जोखिम को कम करती है।',
    },
    quizQuestions: [
      {
        question: 'What does diversification mean?',
        options: ['Investing everything in one stock', 'Spreading investments across different assets', 'Not investing at all', 'Only investing in gold'],
        correct_answer: 1,
        explanation: 'Diversification means spreading your money across different types of investments to reduce risk.',
      },
      {
        question: 'Which portfolio is better diversified?',
        options: ['100% in one stock', '60% equity, 20% debt, 10% gold, 10% cash', '100% in FDs', '100% in crypto'],
        correct_answer: 1,
        explanation: 'A mix of equity, debt, gold, and cash provides the best diversification.',
      },
    ],
  },
  {
    en: {
      title: 'SIP - Systematic Investment Plan',
      description: 'Invest a fixed amount regularly for rupee cost averaging',
      content: 'SIP lets you invest a fixed amount (e.g., ₹5,000) every month automatically. Benefits: rupee cost averaging (you buy more units when prices are low), disciplined investing, and no need to time the market. A ₹5,000/month SIP at 12% returns becomes ~₹11.6L in 10 years.',
      category: 'Investing',
    },
    hi: {
      title: 'SIP - व्यवस्थित निवेश योजना',
      description: 'नियमित रूप से एक निश्चित राशि निवेश करें',
      content: 'SIP आपको हर महीने एक निश्चित राशि निवेश करने में मदद करता है। रुपी कॉस्ट एवरेजिंग का फायदा मिलता है।',
    },
    quizQuestions: [
      {
        question: 'What is rupee cost averaging in SIP?',
        options: ['Getting the same price always', 'Buying more units when prices are low', 'Selling at a loss', 'Investing only once'],
        correct_answer: 1,
        explanation: 'Rupee cost averaging means your fixed SIP amount buys more units when prices drop and fewer when they rise.',
      },
      {
        question: 'What is the biggest advantage of SIP?',
        options: ['Guaranteed returns', 'No need to time the market', 'Zero risk', 'Instant profits'],
        correct_answer: 1,
        explanation: 'SIP removes the need to time the market - you invest consistently regardless of market conditions.',
      },
    ],
  },
  {
    en: {
      title: 'Common Investment Scams',
      description: 'How to spot and avoid pump-and-dump, fake tips, and BNPL traps',
      content: 'Red flags of scams: guaranteed returns (no investment guarantees profit), "double your money" schemes, pressure to invest immediately, unregistered advisors, WhatsApp/Telegram tip groups. BNPL (Buy Now Pay Later) can also be a debt trap. Always verify advisor SEBI registration.',
      category: 'Safety',
    },
    hi: {
      title: 'सामान्य निवेश घोटाले',
      description: 'धोखाधड़ी को कैसे पहचानें और टालें',
      content: 'घोटालों के लक्षण: गारंटीकृत रिटर्न, पैसा डबल, तुरंत निवेश का दबाव। हमेशा SEBI पंजीकरण जांचें।',
    },
    quizQuestions: [
      {
        question: 'Which is a red flag for a scam?',
        options: ['Returns vary based on market', 'Guaranteed 100% returns in 1 month', 'SEBI registered advisor', 'Long-term investment plan'],
        correct_answer: 1,
        explanation: 'Guaranteed high returns in a short time is the biggest red flag for investment scams.',
      },
      {
        question: 'What should you check before trusting a financial advisor?',
        options: ['Their Instagram followers', 'SEBI registration', 'Number of WhatsApp groups they run', 'How expensive their car is'],
        correct_answer: 1,
        explanation: 'Always verify that a financial advisor is registered with SEBI before trusting their advice.',
      },
      {
        question: 'What is a BNPL debt trap?',
        options: ['A safe investment', 'Buying things you can\'t afford with delayed payment that accumulates interest', 'A government scheme', 'A trading strategy'],
        correct_answer: 1,
        explanation: 'Buy Now Pay Later can lead to overspending and accumulating high-interest debt.',
      },
    ],
  },
];

async function seedDatabase() {
  try {
    console.log('Starting database seeding...');
    await initializeDatabase();

    // Create demo users
    console.log('Creating demo users...');
    const demoUsers = [
      {
        email: 'demo@navimoney.app',
        password: 'demo123456',
        name: 'Rahul Kumar',
        age: 23,
        language: 'en',
      },
      {
        email: 'admin@navimoney.app',
        password: 'admin123456',
        name: 'Admin User',
        age: 30,
        language: 'en',
        isAdmin: true,
      },
      {
        email: 'priya@navimoney.app',
        password: 'priya12345',
        name: 'Priya Sharma',
        age: 22,
        language: 'hi',
      },
    ];

    for (const userData of demoUsers) {
      const existing = await Database.queryOne(
        'SELECT id FROM users WHERE email = $1',
        [userData.email]
      );

      if (!existing) {
        const passwordHash = await hashPassword(userData.password);
        const user = await Database.create('users', {
          email: userData.email,
          password_hash: passwordHash,
          name: userData.name,
          age: userData.age,
          language: userData.language,
          is_admin: userData.isAdmin || false,
        });
        console.log(`✓ Created user: ${userData.email}`);

        // Create risk profile for demo user
        if (userData.email === 'demo@navimoney.app') {
          await Database.create('risk_profiles', {
            user_id: user.id,
            risk_score: 45,
            risk_category: 'Cautious',
            income_range: '3L-7L',
            savings_habit: 'occasional',
            investment_goal: 'Build long-term wealth and start first SIP',
          });
          console.log('  ✓ Created risk profile for demo user');
        }
      }
    }

    const ensureQuizQuestions = async (
      lessonId: string,
      language: string,
      quizQuestions: LessonData['quizQuestions']
    ) => {
      for (const q of quizQuestions) {
        const existingQuestion = await Database.queryOne(
          'SELECT id FROM quiz_questions WHERE lesson_id = $1 AND question = $2 AND language = $3',
          [lessonId, q.question, language]
        );

        if (!existingQuestion) {
          await Database.create('quiz_questions', {
            lesson_id: lessonId,
            question: q.question,
            options: q.options,
            correct_answer: q.correct_answer,
            explanation: q.explanation,
            language,
          });
        }
      }
    };

    // Create lessons with quiz questions
    console.log('\nCreating lessons...');
    let lessonOrder = 1;
    for (const lesson of LESSONS) {
      // English version
      const existingEn = await Database.queryOne(
        "SELECT id FROM lessons WHERE title = $1 AND language = 'en'",
        [lesson.en.title]
      );

      const enLesson = existingEn || await Database.create('lessons', {
          title: lesson.en.title,
          description: lesson.en.description,
          content: lesson.en.content,
          language: 'en',
          category: lesson.en.category,
          duration_minutes: 3,
          difficulty_level: 'beginner',
          order_number: lessonOrder,
        });

      // Ensure quiz questions exist for English lesson
      await ensureQuizQuestions(enLesson.id, 'en', lesson.quizQuestions);

      // Hindi version
      const existingHi = await Database.queryOne(
        "SELECT id FROM lessons WHERE title = $1 AND language = 'hi'",
        [lesson.hi.title]
      );

      const hiLesson = existingHi || await Database.create('lessons', {
          title: lesson.hi.title,
          description: lesson.hi.description,
          content: lesson.hi.content,
          language: 'hi',
          category: lesson.en.category,
          duration_minutes: 3,
          difficulty_level: 'beginner',
          order_number: lessonOrder,
        });

      // Keep Hindi flow functional by attaching quiz questions to Hindi lessons too.
      await ensureQuizQuestions(hiLesson.id, 'hi', lesson.quizQuestions);

      console.log(`  ✓ Lesson ${lessonOrder}: ${lesson.en.title} (${lesson.quizQuestions.length} questions)`);
      lessonOrder++;
    }

    console.log('\n✓ Database seeding completed successfully!');
    console.log('\n📋 Demo credentials:');
    console.log('  Email: demo@navimoney.app');
    console.log('  Password: demo123456');
    console.log('\n🔑 Admin credentials:');
    console.log('  Email: admin@navimoney.app');
    console.log('  Password: admin123456');

    process.exit(0);
  } catch (error) {
    console.error('Seeding failed:', error);
    process.exit(1);
  }
}

seedDatabase();
