package org.rohan.jobportal.service;

import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import jakarta.persistence.PersistenceException;
import org.rohan.jobportal.model.JobPost;
import org.rohan.jobportal.repo.JobRepo;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.sql.SQLException;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;

@Service
public class JobService {


    @Autowired
    private JobRepo jobRepo;

    @PersistenceContext
    private EntityManager entityManager;

    @Transactional
    public JobPost addJob(JobPost jobPost) {
        if (jobRepo.existsById(jobPost.getPostId())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Job ID already exists");
        }
        try {
            entityManager.persist(jobPost);
            entityManager.flush();
            return jobPost;
        } catch (PersistenceException ex) {
            // The primary key also protects concurrent requests from overwriting.
            for (Throwable cause = ex; cause != null; cause = cause.getCause()) {
                if (cause instanceof SQLException sql && "23505".equals(sql.getSQLState())) {
                    throw new ResponseStatusException(HttpStatus.CONFLICT, "Job ID already exists", ex);
                }
            }
            throw ex;
        }
    }
    public List<JobPost> getAllJobs(){
       return jobRepo.findAll();
    }

    public JobPost getJob(int postId) {

        return jobRepo.findById(postId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Job not found"));

    }

    @Transactional
    public JobPost updateJob(JobPost jobPost) {
        JobPost existing = getJob(jobPost.getPostId());
        existing.setPostProfile(jobPost.getPostProfile());
        existing.setPostDesc(jobPost.getPostDesc());
        existing.setReqExperience(jobPost.getReqExperience());
        existing.setPostTechStack(jobPost.getPostTechStack());
        return existing;
    }

    @Transactional
    public void deleteJob(int postId) {
        jobRepo.delete(getJob(postId));
    }

    @Transactional
    public void load() {
        if (jobRepo.count() != 0) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Seed is only allowed for an empty database");
        }
        List<JobPost> jobs = new ArrayList<>(Arrays.asList(
                new JobPost(1, "Java Developer", "Must have good experience in core Java and advanced Java", 2,
                        List.of("Core Java", "J2EE", "Spring Boot", "Hibernate")),
                new JobPost(2, "Frontend Developer", "Experience in building responsive web applications using React", 3,
                        List.of("HTML", "CSS", "JavaScript", "React")),
                new JobPost(3, "Data Scientist", "Strong background in machine learning and data analysis", 4,
                        List.of("Python", "Machine Learning", "Data Analysis")),
                new JobPost(4, "Network Engineer", "Design and implement computer networks for efficient data communication", 5,
                        List.of("Networking", "Cisco", "Routing", "Switching")),
                new JobPost(5, "Mobile App Developer", "Experience in mobile app development for iOS and Android", 3,
                        List.of("iOS Development", "Android Development", "Mobile App"))
        ));
        jobs.forEach(this::addJob);
    }

    public List<JobPost> search(String keyword) {
        return jobRepo.findByPostProfileContainingIgnoreCaseOrPostDescContainingIgnoreCase(keyword, keyword);
    }
}
