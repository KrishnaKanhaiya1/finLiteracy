#!/bin/bash
# validate.sh - Validate NaviMoney project completeness

echo "🔍 NaviMoney Project Validation"
echo "=================================="
echo ""

# Color codes
CHECK="✅"
CROSS="❌"
WARN="⚠️"

# Counter
PASS=0
FAIL=0

# Function to check file exists
check_file() {
    if [ -f "$1" ]; then
        echo "$CHECK $1"
        ((PASS++))
    else
        echo "$CROSS $1 (MISSING)"
        ((FAIL++))
    fi
}

# Function to check directory exists
check_dir() {
    if [ -d "$1" ]; then
        echo "$CHECK $1"
        ((PASS++))
    else
        echo "$CROSS $1 (MISSING)"
        ((FAIL++))
    fi
}

echo "📋 CORE DIRECTORIES"
check_dir "backend"
check_dir "frontend"
check_dir "chrome-extension"
check_dir "docs"
check_dir "scripts"
echo ""

echo "📄 CONFIGURATION FILES"
check_file ".env.example"
check_file "docker-compose.yml"
check_file ".gitignore"
check_file "README.md"
echo ""

echo "🔧 BACKEND FILES"
check_dir "backend/src"
check_file "backend/package.json"
check_file "backend/tsconfig.json"
check_file "backend/src/index.ts"
check_file "backend/src/database/connection.ts"
check_file "backend/src/services/aiCoach.ts"
check_file "backend/src/services/riskScoring.ts"
check_file "backend/src/controllers/authController.ts"
check_file "backend/src/routes/index.ts"
check_file "backend/src/middleware/auth.ts"
echo ""

echo "⚛️  FRONTEND FILES"
check_dir "frontend/app"
check_dir "frontend/components"
check_dir "frontend/lib"
check_file "frontend/package.json"
check_file "frontend/app/page.tsx"
check_file "frontend/app/dashboard/page.tsx"
check_file "frontend/app/lessons/page.tsx"
check_file "frontend/app/coach/page.tsx"
check_file "frontend/app/simulator/page.tsx"
check_file "frontend/lib/api.ts"
check_file "frontend/lib/store.ts"
echo ""

echo "🔌 EXTENSION FILES"
check_file "chrome-extension/manifest.json"
check_file "chrome-extension/popup.html"
check_file "chrome-extension/popup.js"
check_file "chrome-extension/content.js"
check_file "chrome-extension/background.js"
echo ""

echo "📚 DOCUMENTATION FILES"
check_file "docs/FEATURES.md"
check_file "docs/DEPLOYMENT.md"
check_file "docs/ARCHITECTURE.md"
check_file "docs/QUICK_START.md"
echo ""

echo "🚀 SCRIPTS"
check_file "scripts/setup.sh"
check_file "scripts/setup.bat"
check_file "scripts/demo.sh"
echo ""

echo "🧪 TEST FILES"
check_file "backend/src/tests/services.test.ts"
echo ""

echo "📊 STATISTICS"
echo "=================================="
echo "✅ Checks passed: $PASS"
echo "❌ Checks failed: $FAIL"
echo ""

if [ $FAIL -eq 0 ]; then
    echo "🎉 PROJECT VALIDATION PASSED!"
    echo ""
    echo "Next steps:"
    echo "1. Run: ./scripts/setup.sh"
    echo "2. Start backend: cd backend && npm run dev"
    echo "3. Start frontend: cd frontend && npm run dev"
    echo "4. Visit: http://localhost:3000"
    exit 0
else
    echo "⚠️  Some files are missing. Please check above."
    exit 1
fi
