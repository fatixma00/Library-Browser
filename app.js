// Getting the buttons and input fields from the HTML codes
const searchBtn = document.getElementById("searchBtn");
const searchInput = document.getElementById("searchInput");
const results = document.getElementById("results");

// When the user clicks the search button
searchBtn.addEventListener("click", () => {

    //Getting the text the user typed
    const query = searchInput.value.trim();

    //If the input is empty then show written message and stop
    if (!query) {
        results.innerHTML = "<p>Please write a book title :)</p>";
        return;
    }
    //If text is typed then start the search
    searchBooks(query);
});
//Allowing the user to press 'enter' as alternative to search button
searchInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") searchBtn.click();
});

//Searching for books using the API from the OpenLibrary website
async function searchBooks(title) {
    //Show message to assure that it's loading
    results.innerHTML = "<p>Searching...</p>";

    //Ask OpenLibrary for books for the written title
    try {
        const response = await fetch(`https://openlibrary.org/search.json?q=${encodeURIComponent(title)}`);
        const data = await response.json();

        //Clear the old results
        results.innerHTML = "";

        //If API returns nothing then show error in following message
        if (!data.docs || data.docs.length === 0) {
            results.innerHTML = "<p>No books were found :(</p>";
            return;
        }
        //Show the first 20 books to fill the page
        data.docs.slice(0, 20).forEach(book => {

        //Load the book cover if possible
            const coverId = book.cover_i;
            const coverImg = coverId
                ? `https://covers.openlibrary.org/b/id/${coverId}-L.jpg`
                : 'https://via.placeholder.com/150x220?text=No+Cover';

        //Create the book card to display the title, author and cover
            const div = document.createElement("div");
            div.className = "book-card";
            div.innerHTML = `
                <img src="${coverImg}" alt="Book cover: ${book.title}">
                <h3>${book.title}</h3>
                <p>${book.author_name ? book.author_name.join(", ") : "Unknown author :("}</p>
            `;
            //Make the book clickable
            div.style.cursor = "pointer";
            //When you click the book, open the book html and then pass the books ID to the URL
            div.addEventListener("click", () => {
                // book.key looks like: "/works/OL12345W"
                window.location.href = `book.html?id=${encodeURIComponent(book.key)}`;
            });
            //Add the card to the page
            results.appendChild(div);
        });
    //If an error would occur
    } catch (error) {
        console.error(error);
        results.innerHTML = "<p>Error loading books. Try again!</p>";
    }
}



