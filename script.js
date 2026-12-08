const API_URL = "https://jsonplaceholder.typicode.com/posts";

const postsContainer = document.getElementById("postsContainer");
const postForm = document.getElementById("postForm");
const searchInput = document.getElementById("searchInput");
const articleCount = document.getElementById("articleCount");
const emptyMessage = document.getElementById("emptyMessage");
const formMessage = document.getElementById("formMessage");

let apiPosts = [];
// Amelioration des fonctionnalites JavaScript
const demoPosts = [
    {
        id: 1,
        title: "Les petits plaisirs du quotidien",
        author: "Lina",
        body: "Prendre un café au soleil, lire quelques pages ou se promener. Les petits moments rendent les journées plus belles.",
        image: "images/article-cafe.svg"
    },
    {
        id: 2,
        title: "Voyager pour découvrir",
        author: "Maya",
        body: "Voyager permet de découvrir de nouveaux paysages, de rencontrer des personnes et de créer des souvenirs inoubliables.",
        image: "images/article-voyage.svg"
    },
    {
        id: 3,
        title: "Trouver l'inspiration",
        author: "Sarah",
        body: "L'inspiration peut venir d'un livre, d'une conversation ou d'une simple idée. Il suffit parfois de prendre le temps d'observer.",
        image: "images/article-inspiration.svg"
    }
];

let localPosts = JSON.parse(localStorage.getItem("miniBlogPosts")) || [];

function savePosts() {
    localStorage.setItem("miniBlogPosts", JSON.stringify(localPosts));
}

function getAllPosts() {
    return [...localPosts, ...demoPosts, ...apiPosts];
}

function createPostCard(post, isLocal = false) {
    const article = document.createElement("article");
    article.className = "post-card";

    if (post.image && post.image.trim() !== "") {
        const img = document.createElement("img");
        img.src = post.image;
        img.alt = post.title;
        img.className = "post-image";
        img.onerror = function () {
            img.style.display = "none";
        };
        article.appendChild(img);
    }

    const content = document.createElement("div");
    content.className = "post-content";

    const meta = document.createElement("div");
    meta.className = "post-meta";
    meta.textContent = "Carnet d'idées";

    const title = document.createElement("h3");
    title.textContent = post.title;

    const body = document.createElement("p");
    body.textContent = post.body;

    const footer = document.createElement("div");
    footer.className = "post-footer";

    const author = document.createElement("span");
    author.className = "post-author";
    author.textContent = "Par " + (post.author || "Anonyme");

    footer.appendChild(author);

    if (isLocal) {
        const deleteButton = document.createElement("button");
        deleteButton.className = "delete-button";
        deleteButton.textContent = "Supprimer";
        deleteButton.type = "button";
        deleteButton.addEventListener("click", function () {
            deletePost(post.id);
        });
        footer.appendChild(deleteButton);
    }

    content.append(meta, title, body, footer);
    article.appendChild(content);
    return article;
}

function displayPosts(posts) {
    postsContainer.innerHTML = "";
    articleCount.textContent = posts.length + (posts.length > 1 ? " articles" : " article");
    emptyMessage.hidden = posts.length !== 0;

    posts.forEach(function (post) {
        const isLocal = localPosts.some(function (item) {
            return item.id === post.id;
        });
        postsContainer.appendChild(createPostCard(post, isLocal));
    });
}

function searchPosts() {
    const word = searchInput.value.toLowerCase().trim();
    const filteredPosts = getAllPosts().filter(function (post) {
        return post.title.toLowerCase().includes(word) ||
               post.body.toLowerCase().includes(word) ||
               (post.author || "").toLowerCase().includes(word);
    });
    displayPosts(filteredPosts);
}

function deletePost(id) {
    localPosts = localPosts.filter(function (post) {
        return post.id !== id;
    });
    savePosts();
    searchPosts();
}

postForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const title = document.getElementById("title").value.trim();
    const author = document.getElementById("author").value.trim();
    const image = document.getElementById("image").value.trim();
    const body = document.getElementById("body").value.trim();

    if (!title || !author || !body) {
        formMessage.textContent = "Merci de remplir les champs obligatoires.";
        return;
    }

    const newPost = {
        id: Date.now(),
        title: title,
        author: author,
        image: image,
        body: body
    };

    localPosts.unshift(newPost);
    savePosts();
    postForm.reset();
    formMessage.textContent = "Ton article a été publié avec succès !";
    searchInput.value = "";
    searchPosts();
});

searchInput.addEventListener("input", searchPosts);

async function loadPosts() {
    try {
        const response = await fetch(API_URL + "?_limit=3");
        if (!response.ok) {
            throw new Error("Erreur lors du chargement");
        }

        const data = await response.json();
        apiPosts = data.map(function (post) {
            return {
                id: "api-" + post.id,
                title: post.title,
                author: "Lecteur du blog",
                body: post.body,
                image: ""
            };
        });
    } catch (error) {
        console.log("Les articles API ne sont pas disponibles pour le moment.");
    }

    displayPosts(getAllPosts());
}

loadPosts();
