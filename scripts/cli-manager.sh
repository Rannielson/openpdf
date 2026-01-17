#!/bin/bash
# PDF Template Engine CLI - Management Scripts

API_BASE_URL="${API_URL:-http://localhost:3000}"

# Colors
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# Helper function
print_header() {
    echo -e "${BLUE}================================${NC}"
    echo -e "${BLUE}$1${NC}"
    echo -e "${BLUE}================================${NC}"
}

print_success() {
    echo -e "${GREEN}✓ $1${NC}"
}

print_error() {
    echo -e "${RED}✗ $1${NC}"
}

# Check if jq is installed
if ! command -v jq &> /dev/null; then
    print_error "jq is required but not installed. Install with: brew install jq"
    exit 1
fi

# Function to create API key
create_api_key() {
    print_header "Create New API Key"
    
    echo -n "API Key Name: "
    read name
    
    echo "Select scopes (space-separated):"
    echo "1) templates:read"
    echo "2) templates:write"
    echo "3) pdf:render"
    echo "4) pdf:read"
    echo "5) All scopes (default)"
    echo -n "Choice [5]: "
    read scope_choice
    
    case $scope_choice in
        1) scopes='["templates:read"]' ;;
        2) scopes='["templates:write"]' ;;
        3) scopes='["pdf:render"]' ;;
        4) scopes='["pdf:read"]' ;;
        *) scopes='["templates:read","templates:write","pdf:render","pdf:read"]' ;;
    esac
    
    response=$(curl -s -X POST "$API_BASE_URL/v1/auth/api-keys" \
        -H "Content-Type: application/json" \
        -d "{\"name\":\"$name\",\"scopes\":$scopes}")
    
    if echo "$response" | jq -e '.apiKey' > /dev/null 2>&1; then
        print_success "API Key created successfully!"
        echo ""
        echo -e "${YELLOW}⚠️  SAVE THIS KEY - IT WILL ONLY BE SHOWN ONCE!${NC}"
        echo ""
        echo "$response" | jq .
        
        # Save to .env file hint
        api_key=$(echo "$response" | jq -r '.apiKey')
        echo ""
        echo "Add to your environment:"
        echo "export PDF_API_KEY='$api_key'"
    else
        print_error "Failed to create API key"
        echo "$response" | jq .
    fi
}

# Function to list API keys
list_api_keys() {
    print_header "API Keys"
    
    response=$(curl -s "$API_BASE_URL/v1/auth/api-keys")
    
    if echo "$response" | jq -e '.' > /dev/null 2>&1; then
        echo "$response" | jq -r '.[] | "ID: \(.id)\nName: \(.name)\nScopes: \(.scopes | join(", "))\nCreated: \(.createdAt)\nLast Used: \(.lastUsedAt // "Never")\n---"'
    else
        print_error "Failed to fetch API keys"
        echo "$response"
    fi
}

# Function to create template
create_template() {
    print_header "Create New Template"
    
    if [ -z "$PDF_API_KEY" ]; then
        print_error "PDF_API_KEY environment variable not set"
        echo "Run: export PDF_API_KEY='your-api-key'"
        exit 1
    fi
    
    echo -n "Template ID: "
    read template_id
    
    echo -n "Template Name: "
    read template_name
    
    echo -n "Subtitle (optional): "
    read subtitle
    
    echo -n "Number of columns: "
    read cols
    
    # Build columns definition
    cols_def="{"
    for ((i=0; i<cols; i++)); do
        echo -n "Column $i label: "
        read label
        echo "Column $i type:"
        echo "  1) text"
        echo "  2) number"
        echo "  3) currency"
        echo "  4) date"
        echo -n "Choice [1]: "
        read type_choice
        
        case $type_choice in
            2) col_type="number" ;;
            3) col_type="currency" ;;
            4) col_type="date" ;;
            *) col_type="text" ;;
        esac
        
        cols_def+="\"$i\":{\"label\":\"$label\",\"type\":\"$col_type\"}"
        
        if [ $i -lt $((cols-1)) ]; then
            cols_def+=","
        fi
    done
    cols_def+="}"
    
    payload="{
        \"id\":\"$template_id\",
        \"name\":\"$template_name\",
        \"subtitle\":\"$subtitle\",
        \"paperSize\":\"A4\",
        \"orientation\":\"portrait\",
        \"columnsCount\":$cols,
        \"columnsDefinition\":$cols_def
    }"
    
    response=$(curl -s -X POST "$API_BASE_URL/v1/templates" \
        -H "Authorization: Bearer $PDF_API_KEY" \
        -H "Content-Type: application/json" \
        -d "$payload")
    
    if echo "$response" | jq -e '.id' > /dev/null 2>&1; then
        print_success "Template created successfully!"
        echo "$response" | jq .
    else
        print_error "Failed to create template"
        echo "$response" | jq .
    fi
}

# Function to list templates
list_templates() {
    print_header "Templates"
    
    if [ -z "$PDF_API_KEY" ]; then
        print_error "PDF_API_KEY environment variable not set"
        exit 1
    fi
    
    response=$(curl -s "$API_BASE_URL/v1/templates" \
        -H "Authorization: Bearer $PDF_API_KEY")
    
    if echo "$response" | jq -e '.' > /dev/null 2>&1; then
        echo "$response" | jq -r '.[] | "ID: \(.id)\nName: \(.name)\nColumns: \(.columnsCount)\nCreated: \(.createdAt)\n---"'
    else
        print_error "Failed to fetch templates"
        echo "$response"
    fi
}

# Function to generate test PDF
generate_test_pdf() {
    print_header "Generate Test PDF"
    
    if [ -z "$PDF_API_KEY" ]; then
        print_error "PDF_API_KEY environment variable not set"
        exit 1
    fi
    
    echo -n "Template ID: "
    read template_id
    
    echo -n "PDF Title: "
    read title
    
    echo -n "PDF Subtitle (optional): "
    read subtitle
    
    # Simple test data
    payload="{
        \"templateId\":\"$template_id\",
        \"content\":{
            \"title\":\"$title\",
            \"subtitle\":\"$subtitle\",
            \"items\":[
                {\"0\":\"Sample 1\",\"1\":\"100\",\"2\":\"R$ 50,00\"},
                {\"0\":\"Sample 2\",\"1\":\"200\",\"2\":\"R$ 75,00\"}
            ]
        }
    }"
    
    print_success "Generating PDF..."
    
    response=$(curl -s -X POST "$API_BASE_URL/v1/pdfs/render" \
        -H "Authorization: Bearer $PDF_API_KEY" \
        -H "Content-Type: application/json" \
        -d "$payload")
    
    doc_id=$(echo "$response" | jq -r '.documentId')
    
    if [ "$doc_id" != "null" ]; then
        print_success "PDF generation started"
        echo "Document ID: $doc_id"
        echo "Checking status in 5 seconds..."
        sleep 5
        
        status_response=$(curl -s "$API_BASE_URL/v1/pdfs/$doc_id" \
            -H "Authorization: Bearer $PDF_API_KEY")
        
        status=$(echo "$status_response" | jq -r '.status')
        pdf_url=$(echo "$status_response" | jq -r '.pdfUrl')
        
        if [ "$status" = "DONE" ]; then
            print_success "PDF generated successfully!"
            echo "Download URL: $API_BASE_URL$pdf_url"
            
            echo -n "Open PDF in browser? [y/N]: "
            read open_pdf
            if [ "$open_pdf" = "y" ] || [ "$open_pdf" = "Y" ]; then
                open "$API_BASE_URL$pdf_url"
            fi
        else
            echo "Status: $status"
            echo "$status_response" | jq .
        fi
    else
        print_error "Failed to generate PDF"
        echo "$response" | jq .
    fi
}

# Main menu
show_menu() {
    clear
    print_header "PDF Template Engine - CLI Manager"
    echo ""
    echo "1) Create API Key"
    echo "2) List API Keys"
    echo "3) Create Template"
    echo "4) List Templates"
    echo "5) Generate Test PDF"
    echo "6) Exit"
    echo ""
    echo -n "Choose an option: "
}

# Main loop
while true; do
    show_menu
    read choice
    echo ""
    
    case $choice in
        1) create_api_key ;;
        2) list_api_keys ;;
        3) create_template ;;
        4) list_templates ;;
        5) generate_test_pdf ;;
        6) print_success "Goodbye!"; exit 0 ;;
        *) print_error "Invalid option" ;;
    esac
    
    echo ""
    echo -n "Press Enter to continue..."
    read
done
