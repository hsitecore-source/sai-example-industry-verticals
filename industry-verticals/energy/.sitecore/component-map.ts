// Below are built-in components that are available in the app, it's recommended to keep them as is
import { NextjsContentSdkComponent } from '@sitecore-content-sdk/nextjs';


import { BYOCWrapper, FEaaSWrapper } from '@sitecore-content-sdk/nextjs';
import { Form } from '@sitecore-content-sdk/nextjs';

// end of built-in import section
import * as VisitorDataPanel from 'src/components/visitor-data-panel/VisitorDataPanel';
import * as Title from 'src/components/title/Title';
import * as ThemeEditor from 'src/components/theme-editor/ThemeEditor';
import * as SocialFollow from 'src/components/social-follow/SocialFollow';
import * as SitecoreNationTransportMap from 'src/components/sitecorenation-transport-map/SitecoreNationTransportMap';
import * as SitecoreNationSteps from 'src/components/sitecorenation-steps/SitecoreNationSteps';
import * as SitecoreNationRelated from 'src/components/sitecorenation-related/SitecoreNationRelated';
import * as SitecoreNationSiteSearch from 'src/components/sitecorenation-site-search/SitecoreNationSiteSearch';
import * as SitecoreNationServiceSearch from 'src/components/sitecorenation-service-search/SitecoreNationServiceSearch';
import * as SitecoreNationServiceCard from 'src/components/sitecorenation-service-card/SitecoreNationServiceCard';
import * as SitecoreNationSectorServices from 'src/components/sitecorenation-sector-services/SitecoreNationSectorServices';
import * as SitecoreNationSectorCards from 'src/components/sitecorenation-sector-cards/SitecoreNationSectorCards';
import * as SitecoreNationRequirements from 'src/components/sitecorenation-requirements/SitecoreNationRequirements';
import * as SitecoreNationQuickActions from 'src/components/sitecorenation-quick-actions/SitecoreNationQuickActions';
import * as SitecoreNationNewsCards from 'src/components/sitecorenation-news-cards/SitecoreNationNewsCards';
import * as SitecoreNationMyTransport from 'src/components/sitecorenation-my-transport/SitecoreNationMyTransport';
import * as SitecoreNationKeyFigures from 'src/components/sitecorenation-key-figures/SitecoreNationKeyFigures';
import * as SitecoreNationHero from 'src/components/sitecorenation-hero/SitecoreNationHero';
import * as SitecoreNationHeader from 'src/components/sitecorenation-header/SitecoreNationHeader';
import * as SitecoreNationForm from 'src/components/sitecorenation-form/SitecoreNationForm';
import * as SitecoreNationFooter from 'src/components/sitecorenation-footer/SitecoreNationFooter';
import * as SitecoreNationFeeAndTime from 'src/components/sitecorenation-fee-and-time/SitecoreNationFeeAndTime';
import * as SitecoreNationContentBody from 'src/components/sitecorenation-content-body/SitecoreNationContentBody';
import * as SitecoreNationConsentBanner from 'src/components/sitecorenation-consent-banner/SitecoreNationConsentBanner';
import * as SitecoreNationAudiencePanel from 'src/components/sitecorenation-audience-panel/SitecoreNationAudiencePanel';
import * as SitecoreNationAudienceHero from 'src/components/sitecorenation-audience-hero/SitecoreNationAudienceHero';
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
import * as MazdaVehicleTiles from 'src/components/mazda-vehicle-tiles/MazdaVehicleTiles';
import * as MazdaSplit from 'src/components/mazda-split/MazdaSplit';
import * as MazdaSpacer from 'src/components/mazda-spacer/MazdaSpacer';
import * as MazdaOwnerTools from 'src/components/mazda-owner-tools/MazdaOwnerTools';
import * as MazdaModelNav from 'src/components/mazda-model-nav/MazdaModelNav';
import * as MazdaKsaWhy from 'src/components/mazda-ksa-why/MazdaKsaWhy';
import * as MazdaKsaServices from 'src/components/mazda-ksa-services/MazdaKsaServices';
import * as MazdaKsaHero from 'src/components/mazda-ksa-hero/MazdaKsaHero';
import * as MazdaKsaHeader from 'src/components/mazda-ksa-header/MazdaKsaHeader';
import * as MazdaKsaFooter from 'src/components/mazda-ksa-footer/MazdaKsaFooter';
import * as MazdaKsaFaq from 'src/components/mazda-ksa-faq/MazdaKsaFaq';
import * as MazdaKsaApp from 'src/components/mazda-ksa-app/MazdaKsaApp';
import * as MazdaHero from 'src/components/mazda-hero/MazdaHero';
import * as MazdaHeader from 'src/components/mazda-header/MazdaHeader';
import * as MazdaGallery from 'src/components/mazda-gallery/MazdaGallery';
import * as MazdaFooter from 'src/components/mazda-footer/MazdaFooter';
import * as MazdaFeatureCards from 'src/components/mazda-feature-cards/MazdaFeatureCards';
import * as MazdaButtonBand from 'src/components/mazda-button-band/MazdaButtonBand';
import * as MazdaBanner from 'src/components/mazda-banner/MazdaBanner';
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
import * as DebTheme from 'src/components/deb-theme/DebTheme';
import * as DebStoryPanel from 'src/components/deb-story-panel/DebStoryPanel';
import * as DebSteps from 'src/components/deb-steps/DebSteps';
import * as DebSampleDashboard from 'src/components/deb-sample-dashboard/DebSampleDashboard';
import * as DebSiteSearch from 'src/components/deb-site-search/DebSiteSearch';
import * as DebQuestions from 'src/components/deb-questions/DebQuestions';
import * as DebProductFacts from 'src/components/deb-product-facts/DebProductFacts';
import * as DebPersonalisedBanner from 'src/components/deb-personalised-banner/DebPersonalisedBanner';
import * as DebPartnerStrip from 'src/components/deb-partner-strip/DebPartnerStrip';
import * as DebPageHero from 'src/components/deb-page-hero/DebPageHero';
import * as DebOfferCards from 'src/components/deb-offer-cards/DebOfferCards';
import * as DebNewsCards from 'src/components/deb-news-cards/DebNewsCards';
import * as DebMonthGlance from 'src/components/deb-month-glance/DebMonthGlance';
import * as DebLoanPlanner from 'src/components/deb-loan-planner/DebLoanPlanner';
import * as DebKeyFigures from 'src/components/deb-key-figures/DebKeyFigures';
import * as DebHeader from 'src/components/deb-header/DebHeader';
import * as DebFooter from 'src/components/deb-footer/DebFooter';
import * as DebFeatureCircles from 'src/components/deb-feature-circles/DebFeatureCircles';
import * as DebEligibilityCheck from 'src/components/deb-eligibility-check/DebEligibilityCheck';
import * as DebDialHero from 'src/components/deb-dial-hero/DebDialHero';
import * as DebConsentBanner from 'src/components/deb-consent-banner/DebConsentBanner';
import * as DebCardRange from 'src/components/deb-card-range/DebCardRange';
import * as DebCardFinder from 'src/components/deb-card-finder/DebCardFinder';
import * as DebCardCompare from 'src/components/deb-card-compare/DebCardCompare';
import * as DebCalltoAction from 'src/components/deb-call-to-action/DebCalltoAction';
import * as DebBranchFinder from 'src/components/deb-branch-finder/DebBranchFinder';
import * as DebApplicationForm from 'src/components/deb-application-form/DebApplicationForm';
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
import * as AstonMartinVehicleTiles from 'src/components/aston-martin-vehicle-tiles/AstonMartinVehicleTiles';
import * as AstonMartinSplit from 'src/components/aston-martin-split/AstonMartinSplit';
import * as AstonMartinSpacer from 'src/components/aston-martin-spacer/AstonMartinSpacer';
import * as AstonMartinOwnerTools from 'src/components/aston-martin-owner-tools/AstonMartinOwnerTools';
import * as AstonMartinModelNav from 'src/components/aston-martin-model-nav/AstonMartinModelNav';
import * as AstonMartinHero from 'src/components/aston-martin-hero/AstonMartinHero';
import * as AstonMartinHeader from 'src/components/aston-martin-header/AstonMartinHeader';
import * as AstonMartinGallery from 'src/components/aston-martin-gallery/AstonMartinGallery';
import * as AstonMartinFooter from 'src/components/aston-martin-footer/AstonMartinFooter';
import * as AstonMartinFeatureCards from 'src/components/aston-martin-feature-cards/AstonMartinFeatureCards';
import * as AstonMartinButtonBand from 'src/components/aston-martin-button-band/AstonMartinButtonBand';
import * as AstonMartinBanner from 'src/components/aston-martin-banner/AstonMartinBanner';
import * as ArticleListing from 'src/components/article-listing/ArticleListing';
import * as ArticleDetails from 'src/components/article-details/ArticleDetails';

export const componentMap = new Map<string, NextjsContentSdkComponent>([
  ['BYOCWrapper', BYOCWrapper],
  ['FEaaSWrapper', FEaaSWrapper],
  ['Form', Form],
  ['VisitorDataPanel', { ...VisitorDataPanel }],
  ['Title', { ...Title }],
  ['ThemeEditor', { ...ThemeEditor }],
  ['SocialFollow', { ...SocialFollow }],
  ['SitecoreNationTransportMap', { ...SitecoreNationTransportMap }],
  ['SitecoreNationSteps', { ...SitecoreNationSteps }],
  ['SitecoreNationRelated', { ...SitecoreNationRelated }],
  ['SitecoreNationSiteSearch', { ...SitecoreNationSiteSearch }],
  ['SitecoreNationServiceSearch', { ...SitecoreNationServiceSearch }],
  ['SitecoreNationServiceCard', { ...SitecoreNationServiceCard }],
  ['SitecoreNationSectorServices', { ...SitecoreNationSectorServices }],
  ['SitecoreNationSectorCards', { ...SitecoreNationSectorCards }],
  ['SitecoreNationRequirements', { ...SitecoreNationRequirements }],
  ['SitecoreNationQuickActions', { ...SitecoreNationQuickActions }],
  ['SitecoreNationNewsCards', { ...SitecoreNationNewsCards }],
  ['SitecoreNationMyTransport', { ...SitecoreNationMyTransport }],
  ['SitecoreNationKeyFigures', { ...SitecoreNationKeyFigures }],
  ['SitecoreNationHero', { ...SitecoreNationHero }],
  ['SitecoreNationHeader', { ...SitecoreNationHeader }],
  ['SitecoreNationForm', { ...SitecoreNationForm }],
  ['SitecoreNationFooter', { ...SitecoreNationFooter }],
  ['SitecoreNationFeeAndTime', { ...SitecoreNationFeeAndTime }],
  ['SitecoreNationContentBody', { ...SitecoreNationContentBody }],
  ['SitecoreNationConsentBanner', { ...SitecoreNationConsentBanner }],
  ['SitecoreNationAudiencePanel', { ...SitecoreNationAudiencePanel }],
  ['SitecoreNationAudienceHero', { ...SitecoreNationAudienceHero }],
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
  ['MazdaVehicleTiles', { ...MazdaVehicleTiles }],
  ['MazdaSplit', { ...MazdaSplit }],
  ['MazdaSpacer', { ...MazdaSpacer }],
  ['MazdaOwnerTools', { ...MazdaOwnerTools }],
  ['MazdaModelNav', { ...MazdaModelNav }],
  ['MazdaKsaWhy', { ...MazdaKsaWhy }],
  ['MazdaKsaServices', { ...MazdaKsaServices, componentType: 'client' }],
  ['MazdaKsaHero', { ...MazdaKsaHero }],
  ['MazdaKsaHeader', { ...MazdaKsaHeader, componentType: 'client' }],
  ['MazdaKsaFooter', { ...MazdaKsaFooter }],
  ['MazdaKsaFaq', { ...MazdaKsaFaq, componentType: 'client' }],
  ['MazdaKsaApp', { ...MazdaKsaApp }],
  ['MazdaHero', { ...MazdaHero }],
  ['MazdaHeader', { ...MazdaHeader }],
  ['MazdaGallery', { ...MazdaGallery }],
  ['MazdaFooter', { ...MazdaFooter }],
  ['MazdaFeatureCards', { ...MazdaFeatureCards }],
  ['MazdaButtonBand', { ...MazdaButtonBand }],
  ['MazdaBanner', { ...MazdaBanner }],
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
  ['DebTheme', { ...DebTheme }],
  ['DebStoryPanel', { ...DebStoryPanel }],
  ['DebSteps', { ...DebSteps }],
  ['DebSampleDashboard', { ...DebSampleDashboard }],
  ['DebSiteSearch', { ...DebSiteSearch }],
  ['DebQuestions', { ...DebQuestions }],
  ['DebProductFacts', { ...DebProductFacts }],
  ['DebPersonalisedBanner', { ...DebPersonalisedBanner }],
  ['DebPartnerStrip', { ...DebPartnerStrip }],
  ['DebPageHero', { ...DebPageHero }],
  ['DebOfferCards', { ...DebOfferCards }],
  ['DebNewsCards', { ...DebNewsCards }],
  ['DebMonthGlance', { ...DebMonthGlance }],
  ['DebLoanPlanner', { ...DebLoanPlanner }],
  ['DebKeyFigures', { ...DebKeyFigures }],
  ['DebHeader', { ...DebHeader }],
  ['DebFooter', { ...DebFooter }],
  ['DebFeatureCircles', { ...DebFeatureCircles }],
  ['DebEligibilityCheck', { ...DebEligibilityCheck }],
  ['DebDialHero', { ...DebDialHero }],
  ['DebConsentBanner', { ...DebConsentBanner }],
  ['DebCardRange', { ...DebCardRange }],
  ['DebCardFinder', { ...DebCardFinder }],
  ['DebCardCompare', { ...DebCardCompare }],
  ['DebCalltoAction', { ...DebCalltoAction }],
  ['DebBranchFinder', { ...DebBranchFinder }],
  ['DebApplicationForm', { ...DebApplicationForm }],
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
  ['AstonMartinVehicleTiles', { ...AstonMartinVehicleTiles }],
  ['AstonMartinSplit', { ...AstonMartinSplit }],
  ['AstonMartinSpacer', { ...AstonMartinSpacer }],
  ['AstonMartinOwnerTools', { ...AstonMartinOwnerTools }],
  ['AstonMartinModelNav', { ...AstonMartinModelNav }],
  ['AstonMartinHero', { ...AstonMartinHero }],
  ['AstonMartinHeader', { ...AstonMartinHeader }],
  ['AstonMartinGallery', { ...AstonMartinGallery }],
  ['AstonMartinFooter', { ...AstonMartinFooter }],
  ['AstonMartinFeatureCards', { ...AstonMartinFeatureCards }],
  ['AstonMartinButtonBand', { ...AstonMartinButtonBand }],
  ['AstonMartinBanner', { ...AstonMartinBanner }],
  ['ArticleListing', { ...ArticleListing }],
  ['ArticleDetails', { ...ArticleDetails }],
]);

export default componentMap;
