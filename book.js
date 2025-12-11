// Getting the book ID from the URL
const params = new URLSearchParams(window.location.search);
const bookId = params.get("id"); // e.g. "/works/OL12345W"

// Getting the elements from the page
const container = document.getElementById("bookDetails");
const backBtn = document.getElementById("backBtn");

// Going back to previous page when clicking the button 'Back'
backBtn?.addEventListener("click", () => {
    window.history.back();
});
//Load the info about a certain book
async function loadBook() {

    // In case of no ID, it cant load
    if (!bookId) {
        container.innerHTML = "<p>No book id provided.</p>";
        return;
    }
    // Fetch the main info about the book
    try {
        const res = await fetch(`https://openlibrary.org${bookId}.json`);
        const data = await res.json();

    // Get the book description of it if possible
        let description = "No description available.";
        if (data.description) {
            description = typeof data.description === "string" ? data.description : data.description.value;
        }
    // Load the authors names
        let authors = "Unknown author";
        if (data.authors && data.authors.length) {
            // each author item may have a key like "/authors/OL123A"

            // Fetch the authors real name using another API call
            const names = await Promise.all(data.authors.map(async a => {
                try {
                    const r = await fetch(`https://openlibrary.org${a.author.key}.json`);
                    const da = await r.json();
                    return da.name || "";
                } catch {
                    return "";
                }
            }));
            authors = names.filter(Boolean).join(", ") || authors;
        }
        // Create the cover image
        const coverUrl = data.covers && data.covers[0]
            ? `https://covers.openlibrary.org/b/id/${data.covers[0]}-L.jpg`
            : "images/no-cover.png";
        // Show these details on the page
        container.innerHTML = `
      <h2>${data.title || "No title"}</h2>
      <img src="${coverUrl}" alt="Cover" style="max-width:220px;">
      <p><strong>Author(s):</strong> ${authors}</p>
      <p><strong>First published:</strong> ${data.first_publish_date || data.created?.value || "Unknown"}</p>
      <h3>Description</h3>
      <p>${description}</p>
    `;
    // If an error occurred
    } catch (err) {
        console.error(err);
        container.innerHTML = "<p>Failed to load book details.</p>";
    }
}
// Run the function when the page loads
loadBook();
