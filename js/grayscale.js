/*!
 * Start Bootstrap - Grayscale Bootstrap Theme (http://startbootstrap.com)
 * Code licensed under the Apache License v2.0.
 * For details, see http://www.apache.org/licenses/LICENSE-2.0.
 */

// jQuery to collapse the navbar on scroll
$(window).scroll(function() {
    if ($(".navbar").offset().top > 50) {
        $(".navbar-fixed-top").addClass("top-nav-collapse");
    } else {
        $(".navbar-fixed-top").removeClass("top-nav-collapse");
    }
});

// jQuery for page scrolling feature - requires jQuery Easing plugin
$(function() {
    $('a.page-scroll').bind('click', function(event) {
        var $anchor = $(this);
        $('html, body').stop().animate({
            scrollTop: $($anchor.attr('href')).offset().top
        }, 1500, 'easeInOutExpo');
        event.preventDefault();
    });
});

// Closes the Responsive Menu on Menu Item Click
$('.navbar-collapse ul li a').click(function() {
    $('.navbar-toggle:visible').click();
});

$('.navbar-custom').on('keydown', function(event) {
    if (event.key === 'Escape' && $('.navbar-collapse').hasClass('in')) {
        $('.navbar-collapse').collapse('hide');
        $('.navbar-toggle').focus();
    }
});

// Restore the topic cover when an external thumbnail fails, including
// cards moved out of a search template after the initial page load.
function showTopicCover(image) {
    if (!image.dataset || !image.dataset.topicCover) return;
    image.src = image.dataset.topicCover;
    delete image.dataset.topicCover;
}
document.addEventListener('error', function(event) {
    showTopicCover(event.target);
}, true);
document.querySelectorAll('img[data-topic-cover]').forEach(function(image) {
    if (image.complete && !image.naturalWidth) showTopicCover(image);
});

// remove the focused state after click,
// otherwise bootstrap will still highlight the link
$("a").mouseup(function(){
    $(this).blur();
});