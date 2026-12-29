package org.rohan.jobportal;

import jakarta.validation.Valid;
import org.rohan.jobportal.model.JobPost;
import org.rohan.jobportal.service.JobService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
public class JobRestController {

    @Autowired
    private JobService service;

    @Value("${app.seed.enabled:false}")
    private boolean seedEnabled;

    @Value("${app.writes.enabled:true}")
    private boolean writesEnabled;

    private void requireWritesEnabled() {
        if (!writesEnabled) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "This demo is read-only");
        }
    }

    @GetMapping("jobPosts")
    public List<JobPost> getALlJobs(){return service.getAllJobs();
 }

    @GetMapping("jobPost/{postId}")
    public JobPost getJob(@PathVariable("postId") int postId){
        return service.getJob(postId);
    }

    @GetMapping("jobPosts/keyword/{keyword}")
        public List<JobPost> searchByKeyword(@PathVariable("keyword") String keyword){
            return service.search(keyword);
        }



    @PostMapping("jobPost")
    public JobPost addJob(@Valid @RequestBody JobPost jobPost){
        requireWritesEnabled();
        return service.addJob(jobPost);
    }

    @PutMapping("jobPost")
    public JobPost updateJob(@Valid @RequestBody JobPost jobPost){
        requireWritesEnabled();
        return service.updateJob(jobPost);
    }

    @DeleteMapping("jobPost/{postId}")
    public String deleteJob(@PathVariable int postId){
        requireWritesEnabled();
        service.deleteJob(postId);
        return "deleted";
    }

    @GetMapping("load")
    public String loadData(){
        if (!seedEnabled) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Seed endpoint disabled");
        }
        requireWritesEnabled();
        service.load();
        return "success";
    }


}
