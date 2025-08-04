import HtmlView from 'react-native-htmlview';
import React from 'react';
import {colors} from '../../styles/Colors';

export const truncateText = (text, maxLength) => {
    if (!text || typeof text !== 'string') {
        return '';
    }
    return text.length > maxLength ? text.substring(0, maxLength) + '...' : text;
};

export const truncateHtml = (html, maxLength) => {
    if (!html || typeof html !== 'string') {
        return '';
    }

    // Remove tags and extract plain text for length calculation
    const strippedText = html.replace(/<\/?[^>]+(>|$)/g, ''); // Regex to remove HTML tags

    // Truncate plain text and append ellipsis if necessary
    if (strippedText.length > maxLength) {
        const truncatedText = strippedText.substring(0, maxLength) + '...';

        // Re-wrap truncated text in a basic `<p>` tag to maintain HTML structure
        return `<p>${truncatedText}</p>`;
    }

    // If no truncation is needed, return the original HTML
    return html;
};

export const htmlView = (content) => {

    return (
        <HtmlView
            value={content}
            stylesheet={{
                fontSize: 14,
                color: colors.secondary,
                h1: {
                    fontSize: 16,
                    fontWeight: 'bold',
                },
                h2: {
                    fontSize: 16,
                    fontWeight: 'bold',
                },
                h3: {
                    fontSize: 16,
                    fontWeight: 'bold',
                },
                h4: {
                    fontSize: 16,
                    fontWeight: 'bold',
                },
                h5: {
                    fontSize: 16,
                    fontWeight: 'bold',
                },
                h6: {
                    fontSize: 16,
                    fontWeight: 'bold',
                },
                p: {
                    lineHeight: 22,
                    fontSize: 14,
                },
            }}
        />
    );
}
