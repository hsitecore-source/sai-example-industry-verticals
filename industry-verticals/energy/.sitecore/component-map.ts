// Below are built-in components that are available in the app, it's recommended to keep them as is
import { NextjsContentSdkComponent } from '@sitecore-content-sdk/nextjs';


import { BYOCWrapper, FEaaSWrapper } from '@sitecore-content-sdk/nextjs';
import { Form } from '@sitecore-content-sdk/nextjs';

// end of built-in import section
import * as Title from 'src/components/title/Title';
import * as ThemeEditor from 'src/components/theme-editor/ThemeEditor';
import * as SocialFollow from 'src/components/social-follow/SocialFollow';
import * as SelectedArticles from 'src/components/selected-articles/SelectedArticles';
import * as SectionWrapper from 'src/components/section-wrapper/SectionWrapper';
import * as SearchResults from 'src/components/search-results/SearchResults';
import * as RowSplitter from 'src/components/row-splitter/RowSplitter';
import * as RichText from 'src/components/rich-text/RichText';
import * as Promo from 'src/components/promo/Promo';
import * as PartialDesignDynamicPlaceholder from 'src/components/partial-design-dynamic-placeholder/PartialDesignDynamicPlaceholder';
import * as PageContent from 'src/components/page-content/PageContent';
import * as SuggestionBlock from 'src/components/non-sitecore/search/SuggestionBlock';
import * as Spinner from 'src/components/non-sitecore/search/Spinner';
import * as SortOrder from 'src/components/non-sitecore/search/SortOrder';
import * as SearchResultsComponent from 'src/components/non-sitecore/search/SearchResultsComponent';
import * as SearchPagination from 'src/components/non-sitecore/search/SearchPagination';
import * as SearchFacets from 'src/components/non-sitecore/search/SearchFacets';
import * as ResultsPerPage from 'src/components/non-sitecore/search/ResultsPerPage';
import * as QuestionsAnswers from 'src/components/non-sitecore/search/QuestionsAnswers';
import * as QueryResultsSummary from 'src/components/non-sitecore/search/QueryResultsSummary';
import * as PreviewSearch from 'src/components/non-sitecore/search/PreviewSearch';
import * as HomeHighlighted from 'src/components/non-sitecore/search/HomeHighlighted';
import * as CardViewSwitcher from 'src/components/non-sitecore/search/CardViewSwitcher';
import * as ArticleHorizontalCard from 'src/components/non-sitecore/search/ArticleHorizontalCard';
import * as ArticleCard from 'src/components/non-sitecore/search/ArticleCard';
import * as Navigation from 'src/components/navigation/Navigation';
import * as LinkList from 'src/components/link-list/LinkList';
import * as Image from 'src/components/image/Image';
import * as HeroBanner from 'src/components/hero-banner/HeroBanner';
import * as Header from 'src/components/header/Header';
import * as GridStatusGauge from 'src/components/gridstatusgauge/GridStatusGauge';
import * as GridChartData from 'src/components/grid-demand/gridChartData';
import * as GridDemand from 'src/components/grid-demand/GridDemand';
import * as GridData from 'src/components/grid-conditions/gridData';
import * as GridConditions from 'src/components/grid-conditions/GridConditions';
import * as Footer from 'src/components/footer/Footer';
import * as Features from 'src/components/features/Features';
import * as ContentBlock from 'src/components/content-block/ContentBlock';
import * as Container from 'src/components/container/Container';
import * as ColumnSplitter from 'src/components/column-splitter/ColumnSplitter';
import * as AvercoreTimeline from 'src/components/avercore-timeline/AvercoreTimeline';
import * as AvercoreTheme from 'src/components/avercore-theme/AvercoreTheme';
import * as AvercoreTestDrive from 'src/components/avercore-test-drive/AvercoreTestDrive';
import * as AvercoreStoryPanel from 'src/components/avercore-story-panel/AvercoreStoryPanel';
import * as AvercoreSpecifications from 'src/components/avercore-specifications/AvercoreSpecifications';
import * as AvercoreSizeOverlay from 'src/components/avercore-size-overlay/AvercoreSizeOverlay';
import * as AvercoreShowroomFinder from 'src/components/avercore-showroom-finder/AvercoreShowroomFinder';
import * as AvercoreRangeGrid from 'src/components/avercore-range-grid/AvercoreRangeGrid';
import * as AvercoreQuestions from 'src/components/avercore-questions/AvercoreQuestions';
import * as AvercorePersonalisedBanner from 'src/components/avercore-personalised-banner/AvercorePersonalisedBanner';
import * as AvercoreOfferCards from 'src/components/avercore-offer-cards/AvercoreOfferCards';
import * as AvercoreMonthlyMatch from 'src/components/avercore-monthly-match/AvercoreMonthlyMatch';
import * as AvercoreModelStage from 'src/components/avercore-model-stage/AvercoreModelStage';
import * as AvercoreLaunchRace from 'src/components/avercore-launch-race/AvercoreLaunchRace';
import * as AvercoreHero from 'src/components/avercore-hero/AvercoreHero';
import * as AvercoreHeader from 'src/components/avercore-header/AvercoreHeader';
import * as AvercoreGallery from 'src/components/avercore-gallery/AvercoreGallery';
import * as AvercoreFooter from 'src/components/avercore-footer/AvercoreFooter';
import * as AvercoreFinder from 'src/components/avercore-finder/AvercoreFinder';
import * as AvercoreFinanceStudio from 'src/components/avercore-finance-studio/AvercoreFinanceStudio';
import * as AvercoreEquipment from 'src/components/avercore-equipment/AvercoreEquipment';
import * as AvercoreElectricTrip from 'src/components/avercore-electric-trip/AvercoreElectricTrip';
import * as AvercoreConsentBanner from 'src/components/avercore-consent-banner/AvercoreConsentBanner';
import * as AvercoreCompareDeck from 'src/components/avercore-compare-deck/AvercoreCompareDeck';
import * as AvercoreCallToAction from 'src/components/avercore-call-to-action/AvercoreCallToAction';
import * as ArticleListing from 'src/components/article-listing/ArticleListing';
import * as ArticleDetails from 'src/components/article-details/ArticleDetails';

export const componentMap = new Map<string, NextjsContentSdkComponent>([
  ['BYOCWrapper', BYOCWrapper],
  ['FEaaSWrapper', FEaaSWrapper],
  ['Form', Form],
  ['Title', { ...Title }],
  ['ThemeEditor', { ...ThemeEditor }],
  ['SocialFollow', { ...SocialFollow }],
  ['SelectedArticles', { ...SelectedArticles }],
  ['SectionWrapper', { ...SectionWrapper }],
  ['SearchResults', { ...SearchResults }],
  ['RowSplitter', { ...RowSplitter }],
  ['RichText', { ...RichText }],
  ['Promo', { ...Promo }],
  ['PartialDesignDynamicPlaceholder', { ...PartialDesignDynamicPlaceholder }],
  ['PageContent', { ...PageContent }],
  ['SuggestionBlock', { ...SuggestionBlock }],
  ['Spinner', { ...Spinner }],
  ['SortOrder', { ...SortOrder }],
  ['SearchResultsComponent', { ...SearchResultsComponent }],
  ['SearchPagination', { ...SearchPagination }],
  ['SearchFacets', { ...SearchFacets }],
  ['ResultsPerPage', { ...ResultsPerPage }],
  ['QuestionsAnswers', { ...QuestionsAnswers }],
  ['QueryResultsSummary', { ...QueryResultsSummary }],
  ['PreviewSearch', { ...PreviewSearch }],
  ['HomeHighlighted', { ...HomeHighlighted }],
  ['CardViewSwitcher', { ...CardViewSwitcher }],
  ['ArticleHorizontalCard', { ...ArticleHorizontalCard }],
  ['ArticleCard', { ...ArticleCard }],
  ['Navigation', { ...Navigation, componentType: 'client' }],
  ['LinkList', { ...LinkList }],
  ['Image', { ...Image }],
  ['HeroBanner', { ...HeroBanner }],
  ['Header', { ...Header, componentType: 'client' }],
  ['GridStatusGauge', { ...GridStatusGauge }],
  ['gridChartData', { ...GridChartData }],
  ['GridDemand', { ...GridDemand }],
  ['gridData', { ...GridData }],
  ['GridConditions', { ...GridConditions }],
  ['Footer', { ...Footer }],
  ['Features', { ...Features, componentType: 'client' }],
  ['ContentBlock', { ...ContentBlock }],
  ['Container', { ...Container }],
  ['ColumnSplitter', { ...ColumnSplitter }],
  ['AvercoreTimeline', { ...AvercoreTimeline }],
  ['AvercoreTheme', { ...AvercoreTheme }],
  ['AvercoreTestDrive', { ...AvercoreTestDrive }],
  ['AvercoreStoryPanel', { ...AvercoreStoryPanel }],
  ['AvercoreSpecifications', { ...AvercoreSpecifications }],
  ['AvercoreSizeOverlay', { ...AvercoreSizeOverlay }],
  ['AvercoreShowroomFinder', { ...AvercoreShowroomFinder }],
  ['AvercoreRangeGrid', { ...AvercoreRangeGrid }],
  ['AvercoreQuestions', { ...AvercoreQuestions }],
  ['AvercorePersonalisedBanner', { ...AvercorePersonalisedBanner }],
  ['AvercoreOfferCards', { ...AvercoreOfferCards }],
  ['AvercoreMonthlyMatch', { ...AvercoreMonthlyMatch }],
  ['AvercoreModelStage', { ...AvercoreModelStage }],
  ['AvercoreLaunchRace', { ...AvercoreLaunchRace }],
  ['AvercoreHero', { ...AvercoreHero }],
  ['AvercoreHeader', { ...AvercoreHeader }],
  ['AvercoreGallery', { ...AvercoreGallery }],
  ['AvercoreFooter', { ...AvercoreFooter }],
  ['AvercoreFinder', { ...AvercoreFinder }],
  ['AvercoreFinanceStudio', { ...AvercoreFinanceStudio }],
  ['AvercoreEquipment', { ...AvercoreEquipment }],
  ['AvercoreElectricTrip', { ...AvercoreElectricTrip }],
  ['AvercoreConsentBanner', { ...AvercoreConsentBanner }],
  ['AvercoreCompareDeck', { ...AvercoreCompareDeck }],
  ['AvercoreCallToAction', { ...AvercoreCallToAction }],
  ['ArticleListing', { ...ArticleListing }],
  ['ArticleDetails', { ...ArticleDetails }],
]);

export default componentMap;
