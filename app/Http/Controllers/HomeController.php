<?php

namespace App\Http\Controllers;

use Illuminate\View\View;

class HomeController extends Controller
{
    /**
     * Show the home page.
     *
     * Content lives here for now. Later it can move to the database
     * (news, events, programmes) without changing the view.
     */
    public function index(): View
    {
        $slides = [
            [
                'eyebrow' => 'Since 1997',
                'title' => 'Learning with spirituality, responsibility and integrity',
                'text' => 'Talamban National High School helps learners in Cebu City grow in knowledge, character and service.',
                'cta' => 'Explore our programmes',
                'href' => '#programmes',
                'image' => 'hero-1.jpg',
            ],
            [
                'eyebrow' => 'Admissions',
                'title' => 'Enroll at Talamban National High School',
                'text' => 'See who can enroll, which documents to bring and what to expect on enrollment day.',
                'cta' => 'Read the enrollment guide',
                'href' => '#admissions',
                'image' => 'hero-2.jpg',
            ],
            [
                'eyebrow' => 'Student life',
                'title' => 'More than the classroom',
                'text' => 'Clubs, sports, the arts and community service give every learner a place to lead and belong.',
                'cta' => 'See student life',
                'href' => '#life',
                'image' => 'hero-3.jpg',
            ],
        ];

        $audiences = [
            'students' => [
                'label' => 'Students',
                'links' => [
                    ['Class schedules', '#'],
                    ['Learning materials', '#'],
                    ['Clubs and organizations', '#life'],
                    ['Student handbook', '#'],
                ],
            ],
            'parents' => [
                'label' => 'Parents',
                'links' => [
                    ['Enrollment guide', '#admissions'],
                    ['School calendar', '#news'],
                    ['Talk to the guidance office', '#contact'],
                    ['Frequently asked questions', '#'],
                ],
            ],
            'teachers' => [
                'label' => 'Teachers',
                'links' => [
                    ['Teaching resources', '#'],
                    ['Forms and templates', '#'],
                    ['Announcements', '#news'],
                    ['Professional development', '#'],
                ],
            ],
            'alumni' => [
                'label' => 'Alumni',
                'links' => [
                    ['Alumni registry', '#'],
                    ['Request records', '#'],
                    ['Alumni stories', '#news'],
                    ['Give back to the school', '#contact'],
                ],
            ],
        ];

        $values = [
            [
                'name' => 'Spirituality',
                'text' => 'We nurture faith, reflection and respect for every belief, so learners grow with a steady sense of purpose.',
                'image' => 'value-spirituality.jpg',
            ],
            [
                'name' => 'Responsibility',
                'text' => 'We expect learners to own their choices, show up for their community and finish what they start.',
                'image' => 'value-responsibility.jpg',
            ],
            [
                'name' => 'Integrity',
                'text' => 'We value honest work and honest words, in the classroom, on the field and online.',
                'image' => 'value-integrity.jpg',
            ],
        ];

        // Level: jhs = Junior High School, shs = Senior High School.
        // Confirm the tracks offered each school year with the school office.
        $programmes = [
            [
                'level' => 'jhs',
                'badge' => 'Grades 7–10',
                'tag' => 'Junior High',
                'title' => 'Junior High School curriculum',
                'text' => 'Core learning in English, Filipino, Mathematics, Science, Araling Panlipunan, MAPEH, TLE and Values Education.',
            ],
            [
                'level' => 'shs',
                'badge' => 'STEM',
                'tag' => 'Senior High',
                'title' => 'Science, Technology, Engineering and Mathematics',
                'text' => 'For learners heading to science, engineering, technology and health-related degrees.',
            ],
            [
                'level' => 'shs',
                'badge' => 'ABM',
                'tag' => 'Senior High',
                'title' => 'Accountancy, Business and Management',
                'text' => 'Builds skills in business, finance and entrepreneurship for college and early careers.',
            ],
            [
                'level' => 'shs',
                'badge' => 'HUMSS',
                'tag' => 'Senior High',
                'title' => 'Humanities and Social Sciences',
                'text' => 'For learners drawn to communication, education, law and public service.',
            ],
            [
                'level' => 'shs',
                'badge' => 'TVL',
                'tag' => 'Senior High',
                'title' => 'Technical-Vocational-Livelihood',
                'text' => 'Hands-on training that leads to job-ready skills and national certification.',
            ],
            [
                'level' => 'all',
                'badge' => 'Support',
                'tag' => 'All levels',
                'title' => 'Guidance and learner support',
                'text' => 'Counselling, career guidance and extra help for learners who need support to keep going.',
            ],
        ];

        $life = [
            ['title' => 'Clubs and organizations', 'text' => 'Find a group that fits your interests.', 'image' => 'life-clubs.jpg', 'size' => 'wide'],
            ['title' => 'Sports', 'text' => 'Train, compete and play fair.', 'image' => 'life-sports.jpg', 'size' => 'tall'],
            ['title' => 'Arts and culture', 'text' => 'Music, dance, theatre and visual arts.', 'image' => 'life-arts.jpg', 'size' => 'std'],
            ['title' => 'Campus ministry', 'text' => 'Reflection and fellowship for all beliefs.', 'image' => 'life-ministry.jpg', 'size' => 'std'],
            ['title' => 'Community service', 'text' => 'Learning by helping our barangay.', 'image' => 'life-service.jpg', 'size' => 'wide'],
        ];

        // Sample entries. Replace with real announcements.
        $featured = [
            'date' => 'October 2026',
            'title' => 'Featured story headline goes here',
            'text' => 'Use this space for the school\'s biggest recent story, such as a contest win, a community project or a milestone. Add a photo and two short sentences.',
            'image' => 'news-featured.jpg',
        ];

        $news = [
            ['date' => 'Oct 2026', 'title' => 'Quarterly exam schedule and reminders'],
            ['date' => 'Oct 2026', 'title' => 'Clean-up and tree-planting drive with barangay partners'],
            ['date' => 'Sep 2026', 'title' => 'Buwan ng Wika programs by the Filipino department'],
            ['date' => 'Sep 2026', 'title' => 'Career talks for Grade 10 and Grade 12 learners'],
        ];

        $events = [
            ['day' => '28', 'month' => 'OCT', 'title' => 'Sample event', 'note' => 'Add title, time and place'],
            ['day' => '05', 'month' => 'NOV', 'title' => 'Sample event', 'note' => 'Add title, time and place'],
            ['day' => '14', 'month' => 'NOV', 'title' => 'Sample event', 'note' => 'Add title, time and place'],
        ];

        return view('home', compact(
            'slides',
            'audiences',
            'values',
            'programmes',
            'life',
            'featured',
            'news',
            'events',
        ));
    }
}
