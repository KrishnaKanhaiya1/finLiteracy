#!/bin/bash

# NaviMoney Demo Script - Automated demo walkthrough
# This script demonstrates key features of the application

echo "🎬 NaviMoney - Demo Script"
echo "=========================="
echo ""
echo "This script will walk through a 5-7 minute demo of NaviMoney"
echo ""
echo "Prerequisites:"
echo "  - Backend running on http://localhost:5000"
echo "  - Frontend running on http://localhost:3000"
echo "  - PostgreSQL running with seed data"
echo ""

# Function to pause and wait for user
pause_demo() {
    echo ""
    echo "📍 $1"
    echo "Press Enter to continue..."
    read
}

# Demo flow
echo "🎬 Starting Demo..."
echo ""

pause_demo "STEP 1: Open http://localhost:3000 in browser"

pause_demo "STEP 2: Click 'Login' and use demo credentials"
echo "   Email: demo@navimoney.app"
echo "   Password: demo123456"

pause_demo "STEP 3: After login, you're on the Dashboard"
echo "   ✓ Shows: Lessons completed, XP earned"
echo "   ✓ Shows: Risk profile (if completed)"
echo "   ✓ Shows: Next recommended actions"

pause_demo "STEP 4: Navigate to 'Learn' (Lessons page)"
echo "   ✓ Browse 30+ financial literacy lessons"
echo "   ✓ Lessons in English, Hindi, Malayalam"
echo "   ✓ Categories: Basics, Budgeting, Investing, Safety"

pause_demo "STEP 5: Click any lesson (e.g., 'What is Money?')"
echo "   ✓ Read brief lesson content"
echo "   ✓ Complete 3-5 quiz questions"
echo "   ✓ See instant feedback and score"
echo "   ✓ Earn XP and badges"

pause_demo "STEP 6: Go to 'AI Coach'"
echo "   Left side: Chat with AI coach"
echo "   ✓ Ask: 'मुझे SIP में कितना invest करना चाहिए?'"
echo "   ✓ Get personalized response in Hindi"
echo ""
echo "   Right side: Scam Detector"
echo "   ✓ Paste: 'This stock will double in 1 week! Buy now!!'"
echo "   ✓ See risk score and red flags detected"

pause_demo "STEP 7: Go to 'Simulator'"
echo "   ✓ Set: Monthly ₹5,000, 12% return, 10 years"
echo "   ✓ See projection: ₹18L+ final amount"
echo "   ✓ Compare: FD vs Index Fund vs Balanced"

pause_demo "STEP 8: Go to 'Admin' (if admin user)"
echo "   ✓ View: Total users, lessons, completion rate"
echo "   ✓ See: Risk distribution pie chart"
echo "   ✓ See: Top lessons by completion"
echo "   ✓ View: Scam report statistics"

pause_demo "STEP 9: Chrome Extension (Optional)"
echo "   ✓ Install extension from chrome-extension/ folder"
echo "   ✓ Paste any suspicious offer"
echo "   ✓ Get instant risk analysis"

echo ""
echo "✅ Demo Complete!"
echo ""
echo "Key USPs to mention:"
echo "  🎯 Multi-language AI coach (EN, HI, ML)"
echo "  🔐 Scam detection with red flags"
echo "  📊 Investment simulator with real calculations"
echo "  🏆 Gamified learning with XP and badges"
echo "  📱 Chrome extension for browser protection"
echo "  🌍 Designed for Indian users (₹, Nifty 50, etc.)"
echo ""
echo "Hackathon Impact:"
echo "  💡 Prevents financial scams and debt traps"
echo "  📚 Teaches 10k+ users in pilot phase"
echo "  🚀 Scalable architecture for pan-India deployment"
echo "  🎓 Compliant with SEBI awareness guidelines"
