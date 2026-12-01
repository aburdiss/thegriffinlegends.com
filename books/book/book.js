let PROJECT_ID = 'qqm8v4gw';
let DATASET = 'production';

const book = window.location.hash;

let QUERY =
  encodeURIComponent(`*[_type == "book" && slug.current == "${book.replace('#', '')}"]{
    _type,
    title,
    "author": author->name,
    description,
    isbn,
    purchaseOptions,
    reviews[] {
      name,
      url,
      "imageUrl": image.asset->url
    },
    "imageUrl": image.asset->url
  }`);
let URL = `https://${PROJECT_ID}.api.sanity.io/v2021-10-21/data/query/${DATASET}?query=${QUERY}`;

const booksContainer = document.querySelector('#book-container');

// fetch the content
fetch(URL)
  .then((res) => res.json())
  .then(({ result }) => {
    const book = result.find((obj) => obj?._type === 'book');

    if (book === undefined) {
      booksContainer.innerHTML = '';
    } else {
      booksContainer.innerHTML = '';

      const metaTitle = `${book.title} | The Griffin Legends`;

      document.title = metaTitle;
      // Open Graph meta tag (e.g., og:title)
      const ogTitle = document.querySelector('meta[property="og:title"]');
      if (ogTitle) {
        ogTitle.setAttribute('content', metaTitle);
      }
      const ogSiteName = document.querySelector(
        'meta[property="og:site_name"]',
      );
      if (ogSiteName) {
        ogSiteName.setAttribute('content', metaTitle);
      }
      const twitterTitle = document.querySelector(
        'meta[property="twitter:title"]',
      );
      if (twitterTitle) {
        twitterTitle.setAttribute('content', metaTitle);
      }

      const bookNode = createBookNode(book);
      booksContainer.appendChild(bookNode);
    }
  })
  .catch((err) => console.error(err));

function createBookNode(bookData) {
  const sectionNode = document.createElement('section');
  sectionNode.classList.add('book');
  sectionNode.classList.add('overlay');
  sectionNode.id = formatSlug(bookData.title);
  const description = document.createElement('div');
  sanityBlockContent(description, bookData.description);
  const innerHtml = `
<div class="image-container">
  <img
    src="${bookData.imageUrl}"
    alt="${bookData.title} Cover"
  />
</div>
<div class="text-container">
  <h2>${bookData.title}</h2>
  <div class="author">
    by <a href="../about#${formatSlug(bookData.author)}" rel="author">${
      bookData.author
    }</a>
  </div>
  <div class="isbn">ISBN ${bookData.isbn}</div>
  ${description.outerHTML}
  <div class="links">
    ${
      bookData.purchaseOptions
        ? bookData.purchaseOptions
            ?.map(function (purchaseOption) {
              const link = `<a class="button" href="${purchaseOption.url.trim()}">${
                purchaseOption.title
              }</a>`;
              return link;
            })
            .reduce(function (acc, cur) {
              return acc + cur;
            }, '')
        : 'There are currently no purchase options'
    }
  </div>
  <h3 class="reviews-heading">Reviews for ${bookData.title}</h3>
  <div class="reviews">
     ${
       bookData.reviews
         ? bookData.reviews
             ?.map(function (review) {
               const imageReview = !!review.imageUrl;
               const link = `<a class="${
                 !imageReview ? 'button' : ''
               }" href="${review.url.trim()}">${
                 imageReview
                   ? `<img src="${review.imageUrl}" alt="${review.name}" />`
                   : review.name
               }</a>`;
               return link;
             })
             .reduce(function (acc, cur) {
               return acc + cur;
             }, '')
         : 'There are currently no reviews.'
     }
  </div>
</div>`;
  sectionNode.innerHTML = innerHtml;
  return sectionNode;
}
