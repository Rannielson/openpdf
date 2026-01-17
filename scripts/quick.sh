#!/bin/bash
# Quick commands for common operations

API_BASE_URL="${API_URL:-http://localhost:3000}"

case "$1" in
    "key:create")
        curl -X POST "$API_BASE_URL/v1/auth/api-keys" \
            -H "Content-Type: application/json" \
            -d "{\"name\":\"${2:-quick-key}\",\"scopes\":[\"templates:read\",\"templates:write\",\"pdf:render\",\"pdf:read\"]}" | jq .
        ;;
    
    "key:list")
        curl -s "$API_BASE_URL/v1/auth/api-keys" | jq .
        ;;
    
    "template:list")
        if [ -z "$PDF_API_KEY" ]; then
            echo "Error: PDF_API_KEY not set"
            exit 1
        fi
        curl -s "$API_BASE_URL/v1/templates" \
            -H "Authorization: Bearer $PDF_API_KEY" | jq .
        ;;
    
    "template:get")
        if [ -z "$PDF_API_KEY" ] || [ -z "$2" ]; then
            echo "Usage: ./quick.sh template:get <template-id>"
            exit 1
        fi
        curl -s "$API_BASE_URL/v1/templates/$2" \
            -H "Authorization: Bearer $PDF_API_KEY" | jq .
        ;;
    
    "pdf:render")
        if [ -z "$PDF_API_KEY" ] || [ -z "$2" ]; then
            echo "Usage: ./quick.sh pdf:render <template-id> [title]"
            exit 1
        fi
        
        title="${3:-Test Report}"
        
        curl -X POST "$API_BASE_URL/v1/pdfs/render" \
            -H "Authorization: Bearer $PDF_API_KEY" \
            -H "Content-Type: application/json" \
            -d "{\"templateId\":\"$2\",\"content\":{\"title\":\"$title\",\"items\":[{\"0\":\"Test\",\"1\":\"123\"}]}}" | jq .
        ;;
    
    "pdf:status")
        if [ -z "$PDF_API_KEY" ] || [ -z "$2" ]; then
            echo "Usage: ./quick.sh pdf:status <document-id>"
            exit 1
        fi
        curl -s "$API_BASE_URL/v1/pdfs/$2" \
            -H "Authorization: Bearer $PDF_API_KEY" | jq .
        ;;
    
    "health")
        curl -s "$API_BASE_URL/health" | jq .
        ;;
    
    *)
        echo "PDF Template Engine - Quick Commands"
        echo ""
        echo "Usage: ./quick.sh <command> [args]"
        echo ""
        echo "Commands:"
        echo "  key:create [name]           Create new API key"
        echo "  key:list                    List all API keys"
        echo "  template:list               List templates (requires PDF_API_KEY)"
        echo "  template:get <id>           Get template by ID"
        echo "  pdf:render <template> [title]  Generate PDF"
        echo "  pdf:status <doc-id>         Check PDF status"
        echo "  health                      API health check"
        echo ""
        echo "Environment:"
        echo "  API_URL          API base URL (default: http://localhost:3000)"
        echo "  PDF_API_KEY      Your API key for authenticated requests"
        exit 1
        ;;
esac
