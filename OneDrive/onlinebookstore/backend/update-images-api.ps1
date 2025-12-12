# Book updates with cover images
$books = @(
    @{
        id = "68d5c6aad58034b69dbe724d"
        title = "Future Worlds"
        coverImage = "https://via.placeholder.com/300x400/2563eb/ffffff?text=Future+Worlds"
    },
    @{
        id = "68d5c6aad58034b69dbe724e"
        title = "The Missing Clue"
        coverImage = "https://via.placeholder.com/300x400/dc2626/ffffff?text=The+Missing+Clue"
    },
    @{
        id = "68d5c6aad58034b69dbe724c"
        title = "The Great Adventure"
        coverImage = "https://via.placeholder.com/300x400/059669/ffffff?text=The+Great+Adventure"
    },
    @{
        id = "68d5c6aad58034b69dbe7250"
        title = "Space Odyssey 2024"
        coverImage = "https://via.placeholder.com/300x400/7c3aed/ffffff?text=Space+Odyssey+2024"
    },
    @{
        id = "68d5c6aad58034b69dbe724f"
        title = "Learning JavaScript"
        coverImage = "https://via.placeholder.com/300x400/ea580c/ffffff?text=Learning+JavaScript"
    }
)

# Base URL for the API
$baseUrl = "http://localhost:5000/api/books"

Write-Host "Updating book cover images..." -ForegroundColor Green

foreach ($book in $books) {
    try {
        $updateData = @{
            coverImage = $book.coverImage
        } | ConvertTo-Json

        $response = Invoke-WebRequest -Uri "$baseUrl/$($book.id)" -Method PUT -Body $updateData -ContentType "application/json" -UseBasicParsing
        
        if ($response.StatusCode -eq 200) {
            Write-Host "✅ Updated '$($book.title)' successfully" -ForegroundColor Green
        } else {
            Write-Host "❌ Failed to update '$($book.title)': Status $($response.StatusCode)" -ForegroundColor Red
        }
    }
    catch {
        Write-Host "❌ Error updating '$($book.title)': $($_.Exception.Message)" -ForegroundColor Red
    }
}

Write-Host "`nVerifying updates..." -ForegroundColor Yellow

# Get all books to verify the updates
try {
    $response = Invoke-WebRequest -Uri $baseUrl -UseBasicParsing
    $data = ($response.Content | ConvertFrom-Json).data.books
    
    Write-Host "`nBook cover images:" -ForegroundColor Yellow
    foreach ($book in $data) {
        $imageStatus = if ($book.coverImage) { $book.coverImage } else { "❌ NO IMAGE" }
        Write-Host "$($book.title): $imageStatus"
    }
}
catch {
    Write-Host "❌ Error verifying updates: $($_.Exception.Message)" -ForegroundColor Red
}

Write-Host "`n🎉 Image update process completed!" -ForegroundColor Green