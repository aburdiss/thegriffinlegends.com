let PROJECT_ID = 'qqm8v4gw';
let DATASET = 'production';
const PAGE_NAME = 'bookPage';
let QUERY = encodeURIComponent(`*[_type in ["${PAGE_NAME}", "book"]]{
  _type == "${PAGE_NAME}" => {
    _type,
    firstSectionHeadline,
    firstSectionText,
    firstSectionLink,
  },
  _type == "book" => {
    _type,
    title,
    slug,
    "author": author->name,
    "imageUrl": image.asset->url
  }
}`);
let URL = `https://${PROJECT_ID}.api.sanity.io/v2021-10-21/data/query/${DATASET}?query=${QUERY}`;

const firstSectionHeadlineContainer = document.querySelector(
  '#first-section-headline',
);
const firstSectionTextContainer = document.querySelector('#first-section-text');

const firstSectionLinkContainer = document.querySelector(
  '#first-section-link-container',
);

const booksContainer = document.querySelector('#books-container');

// fetch the content
fetch(URL)
  .then((res) => res.json())
  .then(({ result }) => {
    const page = result.find((obj) => obj?._type === PAGE_NAME);

    // Put data in books page
    const { firstSectionHeadline, firstSectionText, firstSectionLink } = page;

    firstSectionHeadlineContainer.innerText = firstSectionHeadline;
    sanityBlockContent(firstSectionTextContainer, firstSectionText);
    if (!!firstSectionLink) {
      firstSectionLinkContainer.innerHTML = `<a class="button" href="${firstSectionLink.url}">${firstSectionLink.title}</a>`;
    }

    // Handle all books
    const books = result
      .filter((obj) => obj?._type === 'book')
      .sort(function (a, b) {
        return a.sort > b.sort;
      });
    if (books.length > 0) {
      booksContainer.innerHTML = '';
    }
    books.forEach((book) => {
      const bookNode = createBookNode(book);
      booksContainer.appendChild(bookNode);
    });
  })
  .catch((err) => console.error(err));

function createBookNode(bookData) {
  const sectionNode = document.createElement('a');
  sectionNode.classList.add('book');
  sectionNode.id = bookData.slug.current;
  sectionNode.href = `./book#${bookData.slug.current}`;
  const innerHtml = `
  <img
    src="${bookData.imageUrl}"
    alt="${bookData.title} Cover"
  />
  <div class="overlay">
    <h2 class="title">${bookData.title}</h2>
    <div class="author">${bookData.author}</div>
  </div>`;
  sectionNode.innerHTML = innerHtml;
  return sectionNode;
}
