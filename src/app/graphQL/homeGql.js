import { gql } from "@apollo/client";

export const GET_GIFTS = gql`
  query {
    getGifts {
      id
      name
      amount
      image
      status
      createdAt
    }
  }
`;

export const CREATE_GIFT = gql`
  mutation ($input: GiftInput!) {
    createGift(input: $input) {
      id
      name
    }
  }
`;

export const UPDATE_GIFT = gql`
  mutation ($id: ID!, $input: GiftInput!) {
    updateGift(id: $id, input: $input) {
      id
      name
    }
  }
`;

export const DELETE_GIFT = gql`
  mutation ($id: ID!) {
    deleteGift(id: $id)
  }
`;

export const GET_TESTIMONIALS = gql`
  query {
    testimonials {
      id
      name
      address
      content
      image
      rating
    }
  }
`;

export const CREATE_TESTIMONIAL = gql`
  mutation ($input: CreateTestimonialInput!) {
    createTestimonial(input: $input) {
      id
      name
    }
  }
`;

export const UPDATE_TESTIMONIAL = gql`
  mutation ($id: ID!, $input: UpdateTestimonialInput!) {
    updateTestimonial(id: $id, input: $input) {
      id
    }
  }
`;

export const DELETE_TESTIMONIAL = gql`
  mutation ($id: ID!) {
    deleteTestimonial(id: $id)
  }
`;

export const GET_FAQS = gql`
  query {
    faqs {
      id
      question
      answer
    }
  }
`;

export const CREATE_FAQ = gql`
  mutation ($input: CreateFaqInput!) {
    createFaq(input: $input) {
      id
    }
  }
`;

export const UPDATE_FAQ = gql`
  mutation ($id: ID!, $input: UpdateFaqInput!) {
    updateFaq(id: $id, input: $input) {
      id
    }
  }
`;

export const DELETE_FAQ = gql`
  mutation ($id: ID!) {
    deleteFaq(id: $id)
  }
`;

export const GET_BANNERS = gql`
  query {
    getBanners {
      id
      heading
      subheading
      slug
      sortorder
      bannerlink
      language
     imageUrl
     bannerType
      status
    }
  }
`;

export const CREATE_BANNER = gql`
  mutation CreateBanner($input: CreateBannerInput!) {
    createBanner(input: $input) {
      id
      heading
      slug
      status
    }
  }
`;

export const UPDATE_BANNER = gql`
  mutation UpdateBanner(
    $id: ID!
    $input: UpdateBannerInput!
  ) {
    updateBanner(
      id: $id
      input: $input
    ) {
      id
      heading
      slug
      status
    }
  }
`;

export const DELETE_BANNER = gql`
  mutation DeleteBanner($id: ID!) {
    deleteBanner(id: $id)
  }
`;

export const GET_LIVE_INTERACTION_HISTORY = gql`
  query GetLiveInteractionHistory(
    $searchInput: LiveInteractionHistorySearchInput
  ) {
    getLiveInteractionHistory(searchInput: $searchInput) {
      data {
        sessionId
        liveStreamId
        agoraUid

        userId
        userName
        mobile

        astrologerId
        astrologerName

        interactionType
        status

        ratePerMin
        dhwaniEarned
        astrologerEarned
        chargedCoins

        durationSeconds
        billableMinutes

        requestedAt
        acceptedAt
        startedAt
        endedAt
        createdAt
      }

      totalCount
      currentPage
      totalPages

      totalCoinsDeducted
      totalDhwaniEarned
      totalAstrologerEarned

      totalAudioCalls
      totalVideoCalls
    }
  }
`;


export const GET_PUJA_SERVICES = gql`
  query GetPujaServices {
    pujaServices {
      id
      title
      slug
      image
      category

      shortDescription
      description
      benefits
      howToPerform
      packaging

      price
      mrp
      discount
      customersCount
      rating

      mantraOptions {
        id
        name
        originalPrice
        offerPrice
        sortOrder
      }

      faqs {
        id
        question
        answer
      }

      reviews {
        id
        userName
        rating
        comment
        createdAt
      }
    }
  }
`;

export const CREATE_PUJA_SERVICE = gql`
  mutation CreatePujaService(
    $title: String!
    $slug: String!
    $image: String!
    $category: String
    $shortDescription: String
    $description: String
    $benefits: String
    $howToPerform: String
    $packaging: String
    $price: Float!
    $mrp: Float
    $discount: Float
    $customersCount: Int
    $rating: Float
    $mantraOptions: [PujaMantraOptionInput!]!
    $faqs: [PujaFAQInput!]
  ) {
    createPujaService(
      title: $title
      slug: $slug
      image: $image
      category: $category

      shortDescription: $shortDescription
      description: $description
      benefits: $benefits
      howToPerform: $howToPerform
      packaging: $packaging

      price: $price
      mrp: $mrp
      discount: $discount
      customersCount: $customersCount
      rating: $rating

      mantraOptions: $mantraOptions
      faqs: $faqs
    ) {
      id
      title
    }
  }
`;

export const UPDATE_PUJA_SERVICE = gql`
  mutation UpdatePujaService(
    $id: ID!
    $title: String!
    $slug: String!
    $image: String!
    $category: String
    $shortDescription: String
    $description: String
    $benefits: String
    $howToPerform: String
    $packaging: String
    $price: Float!
    $mrp: Float
    $discount: Float
    $customersCount: Int
    $rating: Float
    $mantraOptions: [PujaMantraOptionInput!]!
    $faqs: [PujaFAQInput!]
  ) {
    updatePujaService(
      id: $id

      title: $title
      slug: $slug
      image: $image
      category: $category

      shortDescription: $shortDescription
      description: $description
      benefits: $benefits
      howToPerform: $howToPerform
      packaging: $packaging

      price: $price
      mrp: $mrp
      discount: $discount
      customersCount: $customersCount
      rating: $rating

      mantraOptions: $mantraOptions
      faqs: $faqs
    ) {
      id
      title
    }
  }
`;

export const DELETE_PUJA_SERVICE = gql`
  mutation DeletePujaService($id: ID!) {
    deletePujaService(id: $id)
  }
`;

 export const DELETE_PUJA_REVIEW = gql`
  mutation DeletePujaReview($id: ID!) {
    deletePujaReview(id: $id)
  }
`;


export const GET_HEALING_ENQUIRIES = gql`
  query GetHealingEnquiries(
    $search: String
    $startDate: String
    $endDate: String
    $page: Int
    $limit: Int
  ) {
    getHealingEnquiries(
      search: $search
      startDate: $startDate
      endDate: $endDate
      page: $page
      limit: $limit
    ) {
      enquiries {
        id
        name
        phone
        dob
        gender
        concern
        tag
        createdAt
      }

      stats {
        total
        today
        thisMonth
      }

      totalRecords
      totalPages
      currentPage
    }
  }
`;

export const GET_LANGUAGES = gql`
  query GetLanguages {
    getLanguages {
      id
      name
      slug
      sortOrder
      isActive
    }
  }
`;

export const CREATE_LANGUAGE = gql`
  mutation CreateLanguage($input: CreateLanguageInput!) {
    createLanguage(input: $input) {
      id
      name
      slug
      sortOrder
      isActive
    }
  }
`;

export const UPDATE_LANGUAGE = gql`
  mutation UpdateLanguage($input: UpdateLanguageInput!) {
    updateLanguage(input: $input) {
      id
      name
      slug
      sortOrder
      isActive
    }
  }
`;

export const DELETE_LANGUAGE = gql`
  mutation DeleteLanguage($id: ID!) {
    deleteLanguage(id: $id)
  }
`;

export const UPDATE_LANGUAGE_STATUS = gql`
  mutation UpdateLanguageStatus($id: ID!, $status: Boolean!) {
    updateLanguageStatus(id: $id, status: $status) {
      id
      isActive
    }
  }
`;